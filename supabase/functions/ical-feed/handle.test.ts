import { describe, expect, it } from "vitest";
import type { Feed } from "../_shared/ical.ts";
import { tokenHash } from "../_shared/token.ts";
import { type Deps, handle, tokenOf } from "./handle.ts";

const TOKEN = "agenda-token-0123456789abcdefghij";
const FEED: Feed = { kind: "person", events: [{ id: "b1", title: "Festival", location: null, orgName: "Stagelight BV", startsOn: "2027-03-09", endsOn: "2027-03-11", ownJob: true }] };

function setup(options: { feed?: Feed | null; allowed?: boolean; fail?: boolean } = {}) {
  const asked: string[] = [];
  let hits = 0;
  const deps: Deps = {
    hit: async () => {
      hits += 1;
      return options.allowed ?? true;
    },
    feed: async (hash) => {
      if (options.fail) throw new Error("down");
      asked.push(hash);
      return options.feed === undefined ? FEED : options.feed;
    },
    origin: "https://kordis-iota.vercel.app",
    now: () => new Date("2026-12-24T10:00:00Z"),
  };
  return { deps, asked, hits: () => hits };
}

const get = (path: string, method = "GET") => new Request(`https://x.supabase.co/functions/v1${path}`, { method, headers: { "x-forwarded-for": "1.2.3.4" } });

describe("ical-feed (3.4)", () => {
  it("gives the calendar for a valid address, asked by its hash, without counting it", async () => {
    const { deps, asked, hits } = setup();
    const response = await handle(get(`/ical-feed/${TOKEN}.ics`), deps);
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("text/calendar; charset=utf-8");
    expect(response.headers.get("x-robots-tag")).toContain("noindex");
    expect(await response.text()).toContain("SUMMARY:Festival");
    expect(asked).toEqual([await tokenHash(TOKEN)]);
    expect(hits()).toBe(0);
  });

  it("a closed or unknown address gives nothing, and the same nothing", async () => {
    const { deps, hits } = setup({ feed: null });
    const closed = await handle(get(`/ical-feed/${TOKEN}.ics`), deps);
    const malformed = await handle(get("/ical-feed/kort.ics"), deps);
    for (const response of [closed, malformed]) {
      expect(response.status).toBe(404);
      expect(await response.text()).toBe("");
    }
    expect(hits()).toBe(2);
  });

  it("too many wrong addresses from one sender: 429", async () => {
    const { deps } = setup({ feed: null, allowed: false });
    expect((await handle(get(`/ical-feed/${TOKEN}.ics`), deps)).status).toBe(429);
  });

  it("only GET and HEAD; HEAD has no body", async () => {
    const { deps } = setup();
    expect((await handle(get(`/ical-feed/${TOKEN}.ics`, "POST"), deps)).status).toBe(404);
    const head = await handle(get(`/ical-feed/${TOKEN}.ics`, "HEAD"), deps);
    expect(head.status).toBe(200);
    expect(await head.text()).toBe("");
  });

  it("the database not answering is 503, never a calendar", async () => {
    const { deps } = setup({ fail: true });
    expect((await handle(get(`/ical-feed/${TOKEN}.ics`), deps)).status).toBe(503);
  });

  it("reads the token from the last part of the address, with or without .ics", () => {
    expect(tokenOf(`https://x/functions/v1/ical-feed/${TOKEN}.ics`)).toBe(TOKEN);
    expect(tokenOf(`https://x/ical-feed/${TOKEN}`)).toBe(TOKEN);
    expect(tokenOf("https://x/ical-feed/")).toBeNull();
  });
});
