import { describe, expect, it } from "vitest";
import type { KvkResult } from "../_shared/kvk.ts";
import { type Deps, handle } from "./handle.ts";

const ORIGIN = "https://kordis-iota.vercel.app";
const ORG = "11111111-1111-4111-8111-111111111111";

function setup(options: { user?: boolean; start?: string; kvk?: KvkResult } = {}) {
  const log: string[] = [];
  const deps: Deps = {
    getUser: async () => (options.user === false ? null : { id: "owner-1", email: "mark@dewit.nl" }),
    hit: async () => true,
    start: async () => {
      log.push("start");
      return { code: options.start ?? "ok", number: "12345678" };
    },
    cancel: async () => void log.push("cancel"),
    verified: async () => (log.push("verified"), "2026-12-20T10:00:00Z"),
    lookup: async () => (log.push("lookup"), options.kvk ?? { state: "found", name: "De Wit Licht B.V.", addressLine: "Kade 12", postalCode: "3011AB", city: "Rotterdam" }),
    origins: [ORIGIN],
    now: () => new Date("2026-12-20T10:00:00Z"),
  };
  return { deps, log };
}

const post = (body: unknown) =>
  new Request("https://f/verify-registration", { method: "POST", headers: { origin: ORIGIN, authorization: "Bearer jwt" }, body: JSON.stringify(body) });

describe("verify-registration", () => {
  it("without a session nothing is checked", async () => {
    const { deps, log } = setup({ user: false });
    expect((await (await handle(post({ orgId: ORG }), deps)).json()).error.code).toBe("not_found");
    expect(log).toEqual([]);
  });

  it("not the owner: the same answer as not there, and the KvK is not asked", async () => {
    const { deps, log } = setup({ start: "not_found" });
    expect((await (await handle(post({ orgId: ORG }), deps)).json()).error.code).toBe("not_found");
    expect(log).toEqual(["start"]);
  });

  it("found: the number counts as checked, with what the KvK has", async () => {
    const { deps, log } = setup();
    const body = await (await handle(post({ orgId: ORG }), deps)).json();
    expect(body.data).toEqual({ state: "verified", at: "2026-12-20T10:00:00Z", kvk: { name: "De Wit Licht B.V.", addressLine: "Kade 12", postalCode: "3011AB", city: "Rotterdam" } });
    expect(log).toEqual(["start", "lookup", "verified"]);
  });

  it("says which of the two when it does not work, and unreachable does not use the day", async () => {
    const notFound = setup({ kvk: { state: "notFound" } });
    expect((await (await handle(post({ orgId: ORG }), notFound.deps)).json()).data.state).toBe("notFound");
    expect(notFound.log).not.toContain("verified");
    const away = setup({ kvk: { state: "unavailable" } });
    expect((await (await handle(post({ orgId: ORG }), away.deps)).json()).data.state).toBe("unavailable");
    expect(away.log).toEqual(["start", "lookup", "cancel"]);
  });

  it("once a day, and never a foreign number", async () => {
    for (const start of ["daily", "foreign"]) {
      const { deps, log } = setup({ start });
      expect((await (await handle(post({ orgId: ORG }), deps)).json()).data.state).toBe(start);
      expect(log).toEqual(["start"]);
    }
  });
});
