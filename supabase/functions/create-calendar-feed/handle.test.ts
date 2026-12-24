import { describe, expect, it } from "vitest";
import { tokenHash } from "../_shared/token.ts";
import { type CreateArgs, type Deps, handle } from "./handle.ts";

const ORIGIN = "https://kordis-iota.vercel.app";
const PROJECT = "11111111-1111-4111-8111-111111111111";
const TOKEN = "agenda-token-0123456789abcdefghij";

function setup(options: { user?: boolean; code?: string; allowed?: boolean } = {}) {
  const calls: CreateArgs[] = [];
  const deps: Deps = {
    getUser: async () => (options.user === false ? null : { id: "mark-1", email: "mark@dewit.nl" }),
    hit: async () => options.allowed ?? true,
    create: async (args) => {
      calls.push(args);
      return { code: options.code ?? "ok", since: "2026-12-24T10:00:00Z" };
    },
    feedBase: "https://x.supabase.co/functions/v1/ical-feed",
    origins: [ORIGIN],
    now: () => new Date("2026-12-24T10:00:00Z"),
    newToken: () => TOKEN,
  };
  return { deps, calls };
}

const post = (body: unknown) =>
  new Request("https://f/create-calendar-feed", { method: "POST", headers: { origin: ORIGIN, authorization: "Bearer jwt" }, body: JSON.stringify(body) });

describe("create-calendar-feed (3.4)", () => {
  it("makes his own address and gives it back once; the database gets only the hash", async () => {
    const { deps, calls } = setup();
    const response = await handle(post({}), deps);
    const body = await response.json();
    expect(body.data).toEqual({ url: `https://x.supabase.co/functions/v1/ical-feed/${TOKEN}.ics`, since: "2026-12-24T10:00:00Z" });
    expect(calls).toEqual([{ actor: "mark-1", projectId: null, tokenHash: await tokenHash(TOKEN) }]);
    expect(JSON.stringify(calls)).not.toContain(TOKEN);
  });

  it("an address for a project goes with the project", async () => {
    const { deps, calls } = setup();
    await handle(post({ projectId: PROJECT }), deps);
    expect(calls[0]!.projectId).toBe(PROJECT);
  });

  it("without a session, or for a project he does not manage: not_found, and no address", async () => {
    const none = setup({ user: false });
    expect((await (await handle(post({}), none.deps)).json()).error.code).toBe("not_found");
    expect(none.calls).toHaveLength(0);
    const other = setup({ code: "not_found" });
    const body = await (await handle(post({ projectId: PROJECT }), other.deps)).json();
    expect(body.error.code).toBe("not_found");
    expect(JSON.stringify(body)).not.toContain(TOKEN);
  });

  it("a project that is not an id is refused before anything is made", async () => {
    const { deps, calls } = setup();
    expect((await (await handle(post({ projectId: "p1" }), deps)).json()).error.code).toBe("invalid_input");
    expect(calls).toHaveLength(0);
  });

  it("too often in an hour: rate_limited", async () => {
    const { deps } = setup({ allowed: false });
    expect((await (await handle(post({}), deps)).json()).error.code).toBe("rate_limited");
  });
});
