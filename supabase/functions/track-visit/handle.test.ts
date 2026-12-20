import { describe, expect, it } from "vitest";
import { countedPath, countedPaths } from "../_shared/analytics.ts";
import { type Deps, MAX_PER_HOUR, type PageViewRow, handle } from "./handle.ts";

const ORIGIN = "https://kordis-iota.vercel.app";

function setup(overrides: Partial<Deps> = {}) {
  const counts = new Map<string, number>();
  const rows: PageViewRow[] = [];
  const deps: Deps = {
    hit: async (key, _action, max) => {
      const n = (counts.get(key) ?? 0) + 1;
      counts.set(key, n);
      return n <= max;
    },
    insert: async (row) => {
      rows.push(row);
    },
    origins: [ORIGIN],
    ownHosts: ["kordis-iota.vercel.app"],
    now: () => new Date("2026-12-20T10:15:00Z"),
    ...overrides,
  };
  return { deps, counts, rows };
}

function post(
  body: unknown,
  { ip = "203.0.113.7", agent = "Mozilla/5.0 (iPhone)" } = {},
) {
  return new Request("https://example.supabase.co/functions/v1/track-visit", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      origin: ORIGIN,
      "x-forwarded-for": ip,
      "user-agent": agent,
    },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

const visit = {
  path: "/prijzen",
  entry: true,
  referrer: "www.google.com",
  device: "mobile",
};

describe("track-visit", () => {
  it("writes one row with the page, the origin and the device, and nothing about the person", async () => {
    const { deps, rows } = setup();
    const response = await handle(post(visit), deps);
    expect(await response.json()).toEqual({ ok: true, data: {} });
    expect(rows).toEqual([
      {
        path: "/prijzen",
        entry: true,
        referrer_host: "www.google.com",
        device: "mobile",
        cta: null,
      },
    ]);
    expect(JSON.stringify(rows)).not.toContain("203.0.113.7");
    expect(JSON.stringify(rows)).not.toContain("iPhone");
  });

  it("keeps only a print of the address for the limit, never the address itself", async () => {
    const { deps, counts } = setup();
    await handle(post(visit), deps);
    expect([...counts.keys()]).toHaveLength(1);
    expect([...counts.keys()][0]).toMatch(/^[0-9a-f]{64}$/);
  });

  it("counts a step inside the site as no visit, without an origin", async () => {
    const { deps, rows } = setup();
    await handle(post({ ...visit, referrer: "kordis-iota.vercel.app" }), deps);
    expect(rows[0]).toMatchObject({ entry: false, referrer_host: null });
  });

  it("writes the place of the button for a click on the primary action", async () => {
    const { deps, rows } = setup();
    await handle(
      post({ path: "/", device: "desktop", cta: "home-hero" }),
      deps,
    );
    expect(rows[0]).toMatchObject({
      path: "/",
      cta: "home-hero",
      entry: false,
      referrer_host: null,
    });
  });

  it("skips a bot without writing", async () => {
    const { deps, rows } = setup();
    const response = await handle(
      post(visit, { agent: "Googlebot/2.1" }),
      deps,
    );
    expect(response.status).toBe(200);
    expect(rows).toEqual([]);
  });

  it.each([
    "/nieuwsbrief/bevestigen/" + "A".repeat(43),
    "/app",
    "/beheer",
    "/blog/Hoofdletter",
    "/prijzen?x=1",
    "https://elders.nl/",
  ])("refuses a page that does not count: %s", async (path) => {
    const { deps, rows } = setup();
    const response = await handle(post({ ...visit, path }), deps);
    expect(response.status).toBe(400);
    expect(rows).toEqual([]);
  });

  it("stops writing after the limit per hour, and still answers the same", async () => {
    const { deps, rows } = setup();
    for (let i = 0; i < MAX_PER_HOUR + 5; i += 1)
      await handle(post(visit), deps);
    expect(rows).toHaveLength(MAX_PER_HOUR);
  });

  it("refuses a body that is not a count", async () => {
    const { deps, rows } = setup();
    expect((await handle(post("geen json"), deps)).status).toBe(400);
    expect((await handle(post({ path: "/", device: "tv" }), deps)).status).toBe(
      400,
    );
    expect(rows).toEqual([]);
  });

  it("knows a post in Backstage, and drops a trailing slash", () => {
    expect(countedPath("/blog/twijfel")).toBe("/blog/twijfel");
    expect(countedPath("/prijzen/")).toBe("/prijzen");
    expect(countedPath("/")).toBe("/");
    expect(countedPaths.length).toBeGreaterThan(10);
  });
});
