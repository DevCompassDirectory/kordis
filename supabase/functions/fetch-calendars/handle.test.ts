import { describe, expect, it } from "vitest";
import type { FetchError } from "../_shared/calendar/address.ts";
import { calendarKey, encryptAddress } from "../_shared/calendar/crypto.ts";
import type { Busy } from "../_shared/calendar/ics.ts";
import { BATCH, type Deps, handle, type SourceRow } from "./handle.ts";

const ORIGIN = "https://kordis-iota.vercel.app";
const CRON = "cron-secret-0123456789";
const SECRET = btoa(String.fromCharCode(...Array.from({ length: 32 }, (_, i) => 200 - i)));
const MINE = "33333333-3333-4333-8333-333333333333";
const ICS = (start: string) =>
  ["BEGIN:VCALENDAR", "BEGIN:VEVENT", "UID:x@test", `DTSTART:${start}`, "DTEND:20270110T235900Z", "END:VEVENT", "END:VCALENDAR"].join("\r\n");

async function rows(addresses: Record<string, string>, profile = "zzp-1"): Promise<SourceRow[]> {
  const key = await calendarKey(SECRET);
  return Promise.all(
    Object.entries(addresses).map(async ([id, address]) => ({
      source_id: id,
      profile_id: profile,
      address_encrypted: await encryptAddress(key!, address),
      last_fetched_at: null,
    })),
  );
}

interface Options {
  rows?: SourceRow[];
  pages?: Record<string, () => Response | Promise<Response>>;
  secret?: string | null;
  user?: string | null;
  replaceCode?: string;
  budgetMs?: number;
  clockStep?: number;
}

function setup(options: Options = {}) {
  const replaced: { id: string; busy: Busy[] }[] = [];
  const errors: { id: string; error: FetchError }[] = [];
  const asked: (string | null)[] = [];
  const logs: string[] = [];
  let time = 0;
  const deps: Deps = {
    secret: CRON,
    key: () => calendarKey(options.secret === undefined ? SECRET : options.secret),
    getUser: async (authorization) => (authorization === "Bearer jwt" && options.user !== null ? { id: options.user ?? "zzp-1", email: "sven@rigging.nl" } : null),
    hit: async () => true,
    toFetch: async (id) => {
      asked.push(id);
      return (options.rows ?? []).filter((r) => id === null || r.source_id === id);
    },
    replace: async (id, busy) => {
      replaced.push({ id, busy });
      return { code: options.replaceCode ?? "ok" };
    },
    recordError: async (id, error) => {
      errors.push({ id, error });
      return { code: "ok" };
    },
    resolve: async (host) => (host === "intern.example.nl" ? ["10.0.0.8"] : ["93.184.216.34"]),
    fetch: (async (input: RequestInfo | URL) => {
      const page = options.pages?.[String(input)];
      if (!page) throw new TypeError("network");
      return page();
    }) as typeof fetch,
    origins: [ORIGIN],
    now: () => new Date("2027-01-07T09:00:00Z"),
    clock: () => (time += options.clockStep ?? 0),
    budgetMs: options.budgetMs,
    log: (message) => logs.push(message),
  };
  return { deps, replaced, errors, asked, logs };
}

const cron = (body = "{}") => new Request("https://f/fetch-calendars", { method: "POST", headers: { authorization: `Bearer ${CRON}` }, body });
const fromApp = (body: unknown, authorization = "Bearer jwt") =>
  new Request("https://f/fetch-calendars", { method: "POST", headers: { origin: ORIGIN, authorization }, body: JSON.stringify(body) });

describe("fetch-calendars, every half hour", () => {
  it("fetches every calendar that counts and replaces its times; a failure is recorded and the old times stay", async () => {
    const list = await rows({
      a: "https://agenda.example.nl/a.ics",
      b: "https://agenda.example.nl/gone.ics",
      c: "https://intern.example.nl/c.ics",
      d: "https://agenda.example.nl/html.ics",
    });
    const { deps, replaced, errors, asked, logs } = setup({
      rows: list,
      pages: {
        "https://agenda.example.nl/a.ics": () => new Response(ICS("20270110T090000Z")),
        "https://agenda.example.nl/gone.ics": () => new Response("", { status: 404 }),
        "https://agenda.example.nl/html.ics": () => new Response("<html>"),
      },
    });
    const response = await handle(cron(), deps);
    expect(await response.json()).toEqual({ ok: true, data: { fetched: 1, failed: 3, left: 0 } });
    expect(asked).toEqual([null]);
    expect(replaced).toEqual([{ id: "a", busy: [{ startsAt: "2027-01-10T09:00:00.000Z", endsAt: "2027-01-10T23:59:00.000Z", allDay: false }] }]);
    // A batch runs side by side: the order in which errors come back is not fixed.
    expect([...errors].sort((x, y) => x.id.localeCompare(y.id))).toEqual([
      { id: "b", error: "not_found" },
      { id: "c", error: "address" },
      { id: "d", error: "invalid" },
    ]);
    expect(logs.join(" ")).not.toContain("example.nl");
  });

  it("an address that no longer opens (another key) is recorded as address", async () => {
    const list = await rows({ a: "https://agenda.example.nl/a.ics" });
    const { deps, errors, replaced } = setup({ rows: list, secret: "een ander geheim" });
    await handle(cron(), deps);
    expect(errors).toEqual([{ id: "a", error: "address" }]);
    expect(replaced).toHaveLength(0);
  });

  it("a calendar switched off in the meantime is no failure", async () => {
    const list = await rows({ a: "https://agenda.example.nl/a.ics" });
    const { deps, errors } = setup({ rows: list, replaceCode: "off", pages: { "https://agenda.example.nl/a.ics": () => new Response(ICS("20270110T090000Z")) } });
    expect(await (await handle(cron(), deps)).json()).toEqual({ ok: true, data: { fetched: 0, failed: 0, left: 0 } });
    expect(errors).toHaveLength(0);
  });

  it("a few at a time, and stops starting new ones when the budget is used", async () => {
    const many: Record<string, string> = {};
    const pages: Options["pages"] = {};
    for (let i = 0; i < BATCH * 3; i++) {
      many[`s${i}`] = `https://agenda.example.nl/${i}.ics`;
      pages[`https://agenda.example.nl/${i}.ics`] = () => new Response(ICS("20270110T090000Z"));
    }
    const { deps, replaced } = setup({ rows: await rows(many), pages, budgetMs: 25, clockStep: 10 });
    const { data } = (await (await handle(cron(), deps)).json()) as { data: { fetched: number; left: number } };
    expect(data.fetched).toBe(BATCH * 2);
    expect(data.left).toBe(BATCH);
    expect(replaced).toHaveLength(BATCH * 2);
  });

  it("without CALENDAR_SECRET it does nothing", async () => {
    const list = await rows({ a: "https://agenda.example.nl/a.ics" });
    const { deps, asked, replaced } = setup({ rows: list, secret: null });
    expect(await (await handle(cron(), deps)).json()).toEqual({ ok: true, data: { fetched: 0, failed: 0, left: 0 } });
    expect(asked).toHaveLength(0);
    expect(replaced).toHaveLength(0);
  });

  it("only POST, and nothing without the secret or a session", async () => {
    const { deps, asked } = setup();
    expect((await handle(new Request("https://f/fetch-calendars"), deps)).status).toBe(404);
    expect((await handle(fromApp({}, "Bearer wrong"), deps)).status).toBe(404);
    expect(asked).toHaveLength(0);
  });
});

describe("fetch-calendars, from the app after switching on", () => {
  it("fetches only that calendar, when it is his", async () => {
    const list = await rows({ [MINE]: "https://agenda.example.nl/a.ics" });
    const { deps, asked, replaced } = setup({ rows: list, pages: { "https://agenda.example.nl/a.ics": () => new Response(ICS("20270110T090000Z")) } });
    const response = await handle(fromApp({ sourceId: MINE }), deps);
    expect(await response.json()).toEqual({ ok: true, data: { result: "ok" } });
    expect(response.headers.get("access-control-allow-origin")).toBe(ORIGIN);
    expect(asked).toEqual([MINE]);
    expect(replaced.map((r) => r.id)).toEqual([MINE]);
  });

  it("says when fetching did not work, with the code the list shows", async () => {
    const list = await rows({ [MINE]: "https://agenda.example.nl/gone.ics" });
    const { deps, errors } = setup({ rows: list, pages: { "https://agenda.example.nl/gone.ics": () => new Response("", { status: 410 }) } });
    expect(await (await handle(fromApp({ sourceId: MINE }), deps)).json()).toEqual({ ok: true, data: { result: "not_found" } });
    expect(errors).toEqual([{ id: MINE, error: "not_found" }]);
  });

  it("the calendar of someone else is not_found, and nothing is fetched", async () => {
    const list = await rows({ [MINE]: "https://agenda.example.nl/a.ics" }, "someone-else");
    const { deps, replaced, errors } = setup({ rows: list });
    expect((await handle(fromApp({ sourceId: MINE }), deps)).status).toBe(404);
    expect(replaced).toHaveLength(0);
    expect(errors).toHaveLength(0);
  });

  it("a body without a calendar id is invalid_input", async () => {
    const { deps } = setup();
    expect((await handle(fromApp({ sourceId: "nee" }), deps)).status).toBe(400);
  });
});
