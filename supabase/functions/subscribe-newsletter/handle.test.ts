import { describe, expect, it } from "vitest";
import type { Mail } from "../_shared/mail/send.ts";
import { tokenHash } from "../_shared/token.ts";
import { type Deps, MAX_PER_HOUR, handle } from "./handle.ts";

const ORIGIN = "https://kordis-iota.vercel.app";
const TOKEN = "A".repeat(43);

function setup(overrides: Partial<Deps> = {}) {
  const counts = new Map<string, number>();
  const calls: Array<{ email: string; source: string; hash: string }> = [];
  const mails: Mail[] = [];
  const deps: Deps = {
    hit: async (key, _action, max) => {
      const n = (counts.get(key) ?? 0) + 1;
      counts.set(key, n);
      return n <= max;
    },
    subscribe: async (email, source, hash) => {
      calls.push({ email, source, hash });
      return true;
    },
    send: async (mail) => {
      mails.push(mail);
      return { sent: true };
    },
    newToken: () => TOKEN,
    origins: [ORIGIN, "http://localhost:5173"],
    now: () => new Date("2026-12-20T10:15:00Z"),
    ...overrides,
  };
  return { deps, counts, calls, mails };
}

function post(body: unknown, { ip = "203.0.113.7", origin = ORIGIN } = {}) {
  return new Request("https://example.supabase.co/functions/v1/subscribe-newsletter", {
    method: "POST",
    headers: { "content-type": "application/json", origin, "x-forwarded-for": ip },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

describe("subscribe-newsletter", () => {
  it("asks the database, and sends the mail with the link to confirm", async () => {
    const { deps, calls, mails } = setup();
    const response = await handle(post({ email: " Lotte@Example.nl ", source: "post" }), deps);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true, data: {} });
    expect(calls).toEqual([{ email: "Lotte@Example.nl", source: "post", hash: await tokenHash(TOKEN) }]);
    expect(mails).toHaveLength(1);
    const mail = mails[0]!;
    expect(mail).toMatchObject({ kind: "newsletter.confirm", to: "Lotte@Example.nl", subject: "Bevestig je aanmelding" });
    expect(mail.text).toContain(`${ORIGIN}/nieuwsbrief/bevestigen/${TOKEN}`);
    expect(mail.html).toContain(`href="${ORIGIN}/nieuwsbrief/bevestigen/${TOKEN}"`);
    expect(mail.html).toContain("Aanmelding bevestigen");
  });

  it("stores only the hash of the token, never the token", async () => {
    const { deps, calls } = setup();
    await handle(post({ email: "lotte@example.nl" }), deps);
    expect(calls[0]!.hash).not.toContain(TOKEN);
    expect(calls[0]!.hash).toMatch(/^[0-9a-f]{64}$/);
    expect(calls[0]!.source).toBe("blog");
  });

  it("sends no mail to an address that is on the list already, and answers the same", async () => {
    const { deps, mails } = setup({ subscribe: async () => false });
    const response = await handle(post({ email: "lotte@example.nl" }), deps);
    expect(await response.json()).toEqual({ ok: true, data: {} });
    expect(mails).toHaveLength(0);
  });

  it("sends a link to the page that asked, and to the site for any other page", async () => {
    const local = setup();
    await handle(post({ email: "a@example.nl" }, { origin: "http://localhost:5173" }), local.deps);
    expect(local.mails[0]!.text).toContain("http://localhost:5173/nieuwsbrief/bevestigen/");
    const other = setup();
    await handle(post({ email: "a@example.nl" }, { origin: "https://elders.example" }), other.deps);
    expect(other.mails[0]!.text).toContain(`${ORIGIN}/nieuwsbrief/bevestigen/`);
  });

  it("names the field when the address is wrong, and asks nothing of the database", async () => {
    const { deps, calls } = setup();
    const response = await handle(post({ email: "geen-adres" }), deps);
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ ok: false, error: { code: "invalid_input", field: "email" } });
    expect(calls).toHaveLength(0);
  });

  it("answers that it worked when the hidden field is filled, and does nothing", async () => {
    const { deps, calls, mails } = setup();
    const response = await handle(post({ email: "a@example.nl", website: "https://spam.example" }), deps);
    expect(response.status).toBe(200);
    expect(calls).toHaveLength(0);
    expect(mails).toHaveLength(0);
  });

  it("refuses the eleventh attempt within the hour, also from other addresses", async () => {
    const { deps } = setup();
    for (let i = 0; i < MAX_PER_HOUR; i++) expect((await handle(post({ email: "a@example.nl" }, { ip: `198.51.100.${i}` }), deps)).status).toBe(200);
    const response = await handle(post({ email: "A@example.nl" }, { ip: "198.51.100.99" }), deps);
    expect(response.status).toBe(429);
    expect(await response.json()).toEqual({ ok: false, error: { code: "rate_limited", minutes: 45 } });
  });

  it("says the service is unavailable when the database does not answer", async () => {
    const { deps, mails } = setup({ subscribe: async () => Promise.reject(new Error("down")) });
    const response = await handle(post({ email: "a@example.nl" }), deps);
    expect(response.status).toBe(503);
    expect(mails).toHaveLength(0);
  });

  it("refuses what is not a form, and answers the preflight", async () => {
    const { deps } = setup();
    expect((await handle(post("geen json"), deps)).status).toBe(400);
    const preflight = await handle(new Request("https://example.supabase.co", { method: "OPTIONS", headers: { origin: ORIGIN } }), deps);
    expect(preflight.status).toBe(204);
    expect(preflight.headers.get("access-control-allow-origin")).toBe(ORIGIN);
  });
});
