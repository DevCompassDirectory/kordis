import { describe, expect, it } from "vitest";
import { createDb } from "../_shared/db.ts";
import { brevoSender, loggedSender, parseSender, type Mail } from "../_shared/mail/send.ts";
import { minutesLeft } from "../_shared/rateLimit.ts";
import { type Deps, MAX_PER_HOUR, handle } from "./handle.ts";

const ORIGIN = "https://kordis-iota.vercel.app";
const valid = { topic: "pilot", name: "Lotte de Vries", email: "lotte@example.nl", company: "", kind: "company", volume: "6-20", message: "" };
const question = { topic: "question", name: "Sanne Bakker", email: "sanne@example.nl", company: "Bakker Licht", message: "Werkt Kordis ook voor een eigen ploeg?" };

function setup(overrides: Partial<Deps> = {}) {
  const counts = new Map<string, number>();
  const rows: Array<Record<string, unknown>> = [];
  const tables: string[] = [];
  const mails: Mail[] = [];
  const deps: Deps = {
    hit: async (key, _action, max) => {
      const n = (counts.get(key) ?? 0) + 1;
      counts.set(key, n);
      return n <= max;
    },
    insert: async (table, row) => {
      tables.push(table);
      rows.push(row);
      return { id: "00000000-0000-0000-0000-000000000001" };
    },
    send: async (mail) => {
      mails.push(mail);
      return { sent: true };
    },
    contactTo: "aanmelding@example.nl",
    origins: [ORIGIN],
    now: () => new Date("2026-12-19T10:15:00Z"),
    ...overrides,
  };
  return { deps, counts, rows, mails, tables };
}

function post(body: unknown, ip = "203.0.113.7") {
  return new Request("https://example.supabase.co/functions/v1/submit-contact", {
    method: "POST",
    headers: { "content-type": "application/json", origin: ORIGIN, "x-forwarded-for": `${ip}, 10.0.0.1` },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

describe("submit-contact", () => {
  it("writes the sign-up and sends the confirmation and the mail to us", async () => {
    const { deps, rows, mails, tables } = setup();
    const response = await handle(post(valid), deps);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true, data: {} });
    expect(response.headers.get("access-control-allow-origin")).toBe(ORIGIN);
    expect(tables).toEqual(["pilot_applications"]);
    expect(rows).toEqual([
      {
        name: "Lotte de Vries",
        email: "lotte@example.nl",
        company_name: null,
        party_kind: "company",
        hires_per_year: "6-20",
        message: null,
        locale: "nl",
      },
    ]);
    expect(mails.map((m) => [m.kind, m.to])).toEqual([
      ["pilot.confirm", "lotte@example.nl"],
      ["pilot.internal", "aanmelding@example.nl"],
    ]);
    expect(mails[0]!.subject).toBe("Je aanmelding is binnen");
    expect(mails[0]!.text).toContain("We reageren binnen vijf werkdagen.");
    expect(mails[1]!.subject).toBe("Nieuwe aanmelding: Lotte de Vries");
    expect(mails[1]!.replyTo).toBe("lotte@example.nl");
    expect(mails[1]!.text).toContain("Zzp'ers per jaar: 6 tot 20");
    expect(mails[1]!.text).toContain("Bedrijfsnaam: niet ingevuld");
  });

  it("writes a question in its own table, with its own mails", async () => {
    const { deps, rows, mails, tables } = setup();
    expect((await handle(post(question), deps)).status).toBe(200);
    expect(tables).toEqual(["contact_messages"]);
    expect(rows).toEqual([
      {
        name: "Sanne Bakker",
        email: "sanne@example.nl",
        company_name: "Bakker Licht",
        message: "Werkt Kordis ook voor een eigen ploeg?",
        locale: "nl",
      },
    ]);
    expect(mails.map((m) => [m.kind, m.subject])).toEqual([
      ["contact.confirm", "Je bericht is binnen"],
      ["contact.internal", "Nieuwe vraag: Sanne Bakker"],
    ]);
    expect(mails[0]!.text).toContain("We reageren binnen vijf werkdagen.");
    expect(mails[1]!.text).toContain("Bericht: Werkt Kordis ook voor een eigen ploeg?");
    expect(mails[1]!.text).not.toContain("Ik ben");
  });

  it("asks a question with a message, and knows only the two topics", async () => {
    const { deps } = setup();
    const field = async (body: unknown) => ((await (await handle(post(body), deps)).json()) as { error: { field: string } }).error.field;
    expect(await field({ ...question, message: " " })).toBe("message");
    expect(await field({ ...question, topic: "anders" })).toBe("topic");
    expect(await field({ name: "x", email: "x@example.nl" })).toBe("topic");
  });

  it("drops the number of zzp'ers for a zzp'er, as the table asks", async () => {
    const { deps, rows } = setup();
    await handle(post({ ...valid, kind: "worker" }), deps);
    expect(rows[0]).toMatchObject({ party_kind: "sole_trader", hires_per_year: null });
  });

  it("answers that it worked when the hidden field is filled, and writes and sends nothing", async () => {
    const { deps, rows, mails } = setup();
    const response = await handle(post({ ...valid, website: "https://spam.example" }), deps);
    expect(response.status).toBe(200);
    expect(rows).toHaveLength(0);
    expect(mails).toHaveLength(0);
  });

  it("refuses the eleventh attempt within the hour, with the minutes to wait", async () => {
    const { deps } = setup();
    for (let i = 0; i < MAX_PER_HOUR; i += 1) {
      expect((await handle(post({ ...valid, email: `p${i}@example.nl` }), deps)).status).toBe(200);
    }
    const response = await handle(post({ ...valid, email: "p10@example.nl" }), deps);
    expect(response.status).toBe(429);
    expect(await response.json()).toEqual({ ok: false, error: { code: "rate_limited", minutes: 45 } });
  });

  it("shares the count between the two forms", async () => {
    const { deps } = setup();
    for (let i = 0; i < 5; i += 1) await handle(post({ ...valid, email: `a${i}@example.nl` }), deps);
    for (let i = 0; i < 5; i += 1) await handle(post({ ...question, email: `b${i}@example.nl` }), deps);
    expect((await handle(post({ ...question, email: "c@example.nl" }), deps)).status).toBe(429);
  });

  it("counts per e-mail address too, from different addresses", async () => {
    const { deps } = setup();
    for (let i = 0; i < MAX_PER_HOUR; i += 1) await handle(post(valid, `198.51.100.${i}`), deps);
    expect((await handle(post(valid, "198.51.100.99"), deps)).status).toBe(429);
  });

  it("counts an attempt with a wrong field, and stores only a print of the address", async () => {
    const { deps, counts } = setup();
    const response = await handle(post({ ...valid, email: "geen adres" }), deps);
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ ok: false, error: { code: "invalid_input", field: "email" } });
    expect([...counts.keys()]).toHaveLength(2);
    for (const key of counts.keys()) expect(key).toMatch(/^[0-9a-f]{64}$/);
  });

  it("names the field that is wrong", async () => {
    const { deps } = setup();
    const missing = async (body: unknown) => ((await (await handle(post(body), deps)).json()) as { error: { field: string } }).error.field;
    expect(await missing({ ...valid, name: " " })).toBe("name");
    expect(await missing({ ...valid, kind: "anders" })).toBe("kind");
    expect(await missing({ ...valid, message: "x".repeat(4001) })).toBe("message");
  });

  it("refuses what is not a form", async () => {
    const { deps } = setup();
    expect((await handle(post("geen json"), deps)).status).toBe(400);
    expect((await handle(post([1, 2]), deps)).status).toBe(400);
    expect((await handle(post("x".repeat(20_001)), deps)).status).toBe(400);
  });

  it("keeps the sign-up when a mail fails", async () => {
    const { deps, rows } = setup({ send: async () => ({ sent: false, error: "down" }) });
    const response = await handle(post(valid), deps);
    expect(response.status).toBe(200);
    expect(rows).toHaveLength(1);
  });

  it("says the service is unavailable when the row cannot be written", async () => {
    const { deps, mails } = setup({
      insert: async () => {
        throw new Error("down");
      },
    });
    const response = await handle(post(valid), deps);
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ ok: false, error: { code: "unavailable" } });
    expect(mails).toHaveLength(0);
  });

  it("answers the browser's preflight, and only names an address of the site", async () => {
    const { deps } = setup();
    const preflight = await handle(new Request("https://x/", { method: "OPTIONS", headers: { origin: ORIGIN } }), deps);
    expect(preflight.status).toBe(204);
    expect(preflight.headers.get("access-control-allow-origin")).toBe(ORIGIN);
    const other = await handle(new Request("https://x/", { method: "OPTIONS", headers: { origin: "https://evil.example" } }), deps);
    expect(other.headers.get("access-control-allow-origin")).toBeNull();
  });
});

describe("the shared code", () => {
  it("counts the minutes to the end of the window", () => {
    expect(minutesLeft(new Date("2026-12-19T10:15:00Z"), 3600)).toBe(45);
    expect(minutesLeft(new Date("2026-12-19T10:59:59Z"), 3600)).toBe(1);
  });

  it("reads the sender", () => {
    expect(parseSender("Kordis <hallo@example.nl>")).toEqual({ name: "Kordis", email: "hallo@example.nl" });
    expect(parseSender("hallo@example.nl")).toEqual({ name: "Kordis", email: "hallo@example.nl" });
    expect(parseSender("")).toBeNull();
  });

  it("does not send without a key, and logs every mail, also a failed one", async () => {
    const logged: Array<Record<string, unknown>> = [];
    const send = loggedSender(brevoSender(undefined, "Kordis <hallo@example.nl>"), {
      insert: async <T,>(table: string, row: Record<string, unknown>) => {
        logged.push({ table, ...row });
        return {} as T;
      },
    });
    const result = await send({ kind: "contact.confirm", to: "a@example.nl", subject: "s", text: "t", html: "h" });
    expect(result.sent).toBe(false);
    expect(logged).toEqual([
      expect.objectContaining({ table: "mail_log", kind: "contact.confirm", to_email: "a@example.nl", status: "failed" }),
    ]);
  });

  it("sends through Brevo with the key in a header", async () => {
    const calls: Array<{ url: string; init: RequestInit }> = [];
    const doFetch = (async (url: string, init: RequestInit) => {
      calls.push({ url, init });
      return Response.json({ messageId: "<m1>" }, { status: 201 });
    }) as unknown as typeof fetch;
    const result = await brevoSender("key", "Kordis <hallo@example.nl>", doFetch)({
      kind: "contact.confirm",
      to: "a@example.nl",
      subject: "s",
      text: "t",
      html: "h",
    });
    expect(result).toEqual({ sent: true, providerId: "<m1>" });
    expect(calls[0]!.url).toBe("https://api.brevo.com/v3/smtp/email");
    expect((calls[0]!.init.headers as Record<string, string>)["api-key"]).toBe("key");
  });

  it("calls rate_limit_hit and inserts through PostgREST", async () => {
    const calls: string[] = [];
    const doFetch = (async (url: string) => {
      calls.push(url);
      return Response.json(url.endsWith("rate_limit_hit") ? true : [{ id: "1" }]);
    }) as unknown as typeof fetch;
    const db = createDb("https://p.supabase.co", "service", doFetch);
    expect(await db.rpc("rate_limit_hit", {})).toBe(true);
    expect(await db.insert("pilot_applications", {})).toEqual({ id: "1" });
    expect(calls).toEqual(["https://p.supabase.co/rest/v1/rpc/rate_limit_hit", "https://p.supabase.co/rest/v1/pilot_applications"]);
  });
});
