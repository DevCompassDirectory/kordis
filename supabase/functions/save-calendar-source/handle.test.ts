import { describe, expect, it } from "vitest";
import { calendarKey, decryptAddress } from "../_shared/calendar/crypto.ts";
import { type Deps, handle, MAX_SAVES_PER_HOUR, type SaveArgs, type SaveResult } from "./handle.ts";

const ORIGIN = "https://kordis-iota.vercel.app";
const SECRET = btoa(String.fromCharCode(...Array.from({ length: 32 }, (_, i) => i + 1)));
const ADDRESS = "webcal://p52-caldav.icloud.com/published/2/MTIzNDU2Nzg5MDEyMzQ1Njc4OTA";
const FETCHED = "https://p52-caldav.icloud.com/published/2/MTIzNDU2Nzg5MDEyMzQ1Njc4OTA";
const SOURCE = "22222222-2222-4222-8222-222222222222";
const ICS = [
  "BEGIN:VCALENDAR",
  "PRODID:-//Apple Inc.//iCloud//NL",
  "BEGIN:VEVENT",
  "UID:a@icloud.com",
  "SUMMARY:Tandarts",
  "DTSTART:20270110T090000Z",
  "DTEND:20270110T100000Z",
  "END:VEVENT",
  "BEGIN:VEVENT",
  "UID:shift-1@kordis",
  "DTSTART:20270111T090000Z",
  "DTEND:20270111T100000Z",
  "END:VEVENT",
  "END:VCALENDAR",
].join("\r\n");

function setup(options: { secret?: string | null; result?: SaveResult; body?: string; status?: number; user?: boolean; limited?: boolean; dbFails?: boolean } = {}) {
  const saved: SaveArgs[] = [];
  const fetched: string[] = [];
  const deps: Deps = {
    getUser: async () => (options.user === false ? null : { id: "zzp-1", email: "sven@rigging.nl" }),
    hit: async () => !options.limited,
    key: () => calendarKey(options.secret === undefined ? SECRET : options.secret),
    save: async (args) => {
      if (options.dbFails) throw new Error("down");
      saved.push(args);
      return options.result ?? { code: "ok", sourceId: SOURCE };
    },
    own: { origins: ["https://abcd.supabase.co", ORIGIN], path: "/functions/v1/ical-feed" },
    resolve: async () => ["17.253.144.10"],
    fetch: (async (input: RequestInfo | URL) => {
      fetched.push(String(input));
      return new Response(options.body ?? ICS, { status: options.status ?? 200 });
    }) as typeof fetch,
    origins: [ORIGIN],
    now: () => new Date("2027-01-07T09:00:00Z"),
  };
  return { deps, saved, fetched };
}

const request = (body: unknown, method = "POST") =>
  new Request("https://f/save-calendar-source", {
    method,
    headers: { origin: ORIGIN, authorization: "Bearer jwt" },
    body: method === "POST" ? JSON.stringify(body) : undefined,
  });

async function answer(response: Response) {
  return { status: response.status, body: (await response.json()) as { ok: boolean; data?: unknown; error?: Record<string, unknown> } };
}

describe("save-calendar-source", () => {
  it("adds a calendar: fetched once over https, only begin and end, the address encrypted, the service guessed", async () => {
    const { deps, saved, fetched } = setup();
    const { status, body } = await answer(await handle(request({ name: "Thuis", address: ADDRESS }), deps));
    expect(status).toBe(200);
    expect(body).toEqual({ ok: true, data: { sourceId: SOURCE, busy: 1 } });
    expect(fetched).toEqual([FETCHED]);
    expect(saved).toHaveLength(1);
    const args = saved[0]!;
    expect(args).toMatchObject({ p_actor: "zzp-1", p_source: null, p_name: "Thuis", p_provider: "icloud" });
    expect(args.p_busy).toEqual([{ startsAt: "2027-01-10T09:00:00.000Z", endsAt: "2027-01-10T10:00:00.000Z", allDay: false }]);
    expect(args.p_address_encrypted).not.toContain("icloud");
    expect(JSON.stringify(args)).not.toContain("Tandarts");
    const key = await calendarKey(SECRET);
    expect(await decryptAddress(key!, args.p_address_encrypted)).toBe(FETCHED);
  });

  it("replaces the address of his calendar, keeping the name when none is given", async () => {
    const { deps, saved } = setup();
    const { status } = await answer(await handle(request({ sourceId: SOURCE, address: FETCHED }), deps));
    expect(status).toBe(200);
    expect(saved[0]).toMatchObject({ p_source: SOURCE, p_name: null });
  });

  it("a new calendar needs a name", async () => {
    const { deps, saved } = setup();
    const { status, body } = await answer(await handle(request({ address: ADDRESS }), deps));
    expect(status).toBe(400);
    expect(body.error).toEqual({ code: "invalid_input", field: "name" });
    expect(saved).toHaveLength(0);
  });

  it("says why an address does not work, never the address itself, and keeps nothing", async () => {
    const cases: [Partial<Parameters<typeof setup>[0]>, string, string][] = [
      [{}, "http://agenda.example.nl/a.ics", "address"],
      [{}, "geen adres", "invalid"],
      [{}, "https://abcd.supabase.co/functions/v1/ical-feed/agenda-token-0123456789abcdefghij.ics", "own"],
      [{ status: 404 }, ADDRESS, "not_found"],
      [{ body: "<html></html>" }, ADDRESS, "invalid"],
      [{ body: ICS.replace("-//Apple Inc.//iCloud//NL", "-//Kordis//Agenda//NL") }, ADDRESS, "own"],
    ];
    for (const [options, address, reason] of cases) {
      const { deps, saved } = setup(options);
      const response = await handle(request({ name: "Werk", address }), deps);
      const text = await response.text();
      expect(response.status, reason).toBe(400);
      expect(JSON.parse(text).error).toEqual({ code: "invalid_input", field: "address", reason });
      expect(text).not.toContain("example.nl");
      expect(text).not.toContain("icloud");
      expect(saved).toHaveLength(0);
    }
  });

  it("without CALENDAR_SECRET nothing is fetched or kept: unavailable", async () => {
    const { deps, saved, fetched } = setup({ secret: null });
    const { status, body } = await answer(await handle(request({ name: "Werk", address: ADDRESS }), deps));
    expect(status).toBe(503);
    expect(body.error).toEqual({ code: "unavailable" });
    expect(fetched).toHaveLength(0);
    expect(saved).toHaveLength(0);
  });

  it("the codes of the database: twenty calendars, not his, invalid; and the database down", async () => {
    const tooMany = setup({ result: { code: "too_many" } });
    expect((await answer(await handle(request({ name: "Werk", address: ADDRESS }), tooMany.deps))).body.error).toEqual({ code: "conflict", reason: "too_many" });
    const notHis = setup({ result: { code: "not_found" } });
    expect((await answer(await handle(request({ sourceId: SOURCE, address: ADDRESS }), notHis.deps))).status).toBe(404);
    const invalid = setup({ result: { code: "invalid" } });
    expect((await answer(await handle(request({ name: "Werk", address: ADDRESS }), invalid.deps))).body.error).toEqual({ code: "invalid_input" });
    const down = setup({ dbFails: true });
    expect((await answer(await handle(request({ name: "Werk", address: ADDRESS }), down.deps))).status).toBe(503);
  });

  it("without a session not_found; too often rate_limited; only POST", async () => {
    const anonymous = setup({ user: false });
    expect((await handle(request({ name: "Werk", address: ADDRESS }), anonymous.deps)).status).toBe(404);
    const limited = setup({ limited: true });
    const { status, body } = await answer(await handle(request({ name: "Werk", address: ADDRESS }), limited.deps));
    expect(status).toBe(429);
    expect(body.error?.code).toBe("rate_limited");
    expect(limited.fetched).toHaveLength(0);
    expect(MAX_SAVES_PER_HOUR).toBe(20);
    const { deps } = setup();
    expect((await handle(request(null, "GET"), deps)).status).toBe(404);
    const preflight = await handle(request(null, "OPTIONS"), deps);
    expect(preflight.status).toBe(204);
    expect(preflight.headers.get("access-control-allow-origin")).toBe(ORIGIN);
  });
});
