import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { countedPaths } from "~shared/analytics.ts";
import { paths } from "~/core/routing/paths";

const sent: Array<{ url: string; body: Record<string, unknown> }> = [];

beforeEach(() => {
  sent.length = 0;
  vi.resetModules();
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init: RequestInit) => {
      sent.push({
        url,
        body: JSON.parse(String(init.body)) as Record<string, unknown>,
      });
      return new Response("{}");
    }),
  );
  localStorage.clear();
  document.cookie
    .split(";")
    .forEach(
      (c) =>
        (document.cookie = `${c.split("=")[0]}=;expires=Thu, 01 Jan 1970 00:00:00 GMT`),
    );
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

async function load(enabled = true) {
  const module = await import("./analytics");
  module.setTracking(enabled ? "https://example.supabase.co" : null);
  return module;
}

describe("the own count (V.17)", () => {
  it("counts the paths of kind site and legal from the register, and nothing else", () => {
    const counted = Object.values(paths)
      .filter((route) => route.kind === "site" || route.kind === "legal")
      .map((route) => route.path);
    expect([...countedPaths].sort()).toEqual(counted.sort());
  });

  it("sends the page, phone or computer, and the origin of the first page, to track-visit", async () => {
    const { trackPage } = await load();
    trackPage("/prijzen");
    trackPage("/contact");
    expect(sent.map((s) => s.url)).toEqual([
      "https://example.supabase.co/functions/v1/track-visit",
      "https://example.supabase.co/functions/v1/track-visit",
    ]);
    expect(sent[0]?.body).toMatchObject({
      path: "/prijzen",
      entry: true,
      device: expect.stringMatching(/^(mobile|desktop)$/),
    });
    expect(sent[1]?.body).toMatchObject({
      path: "/contact",
      entry: false,
      referrer: null,
    });
  });

  it("keeps nothing in the browser: no cookie and nothing in the storage", async () => {
    const { trackPage, trackCta } = await load();
    trackPage("/");
    trackCta("/", "home-hero");
    expect(document.cookie).toBe("");
    expect(localStorage.length).toBe(0);
    expect(sessionStorage.length).toBe(0);
  });

  it("never counts a link page, the app or the admin", async () => {
    const { trackPage } = await load();
    trackPage(`/nieuwsbrief/bevestigen/${"A".repeat(43)}`);
    trackPage("/nieuwsbrief/afmelden/abc");
    trackPage("/start");
    trackPage("/beheer");
    expect(sent).toEqual([]);
  });

  it("sends a click on the primary action with the place of the button", async () => {
    const { trackCta } = await load();
    trackCta("/voor-zzp", "workers-end");
    expect(sent[0]?.body).toMatchObject({
      path: "/voor-zzp",
      cta: "workers-end",
      entry: false,
    });
  });

  it("counts nothing without the address of the project", async () => {
    const { trackPage } = await load(false);
    trackPage("/");
    expect(sent).toEqual([]);
  });
});
