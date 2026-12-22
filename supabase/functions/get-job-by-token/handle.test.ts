import { describe, expect, it } from "vitest";
import { type Deps, handle, type JobByToken, shown } from "./handle.ts";

const ORIGIN = "https://kordis-iota.vercel.app";
const TOKEN = "token-voor-sven-0123456789abcdef";

function setup(view: JobByToken, user = false) {
  const seen: Array<string | null> = [];
  const deps: Deps = {
    hit: async () => true,
    getUser: async () => (user ? { id: "user-1", email: "sven@rigging.nl" } : null),
    view: async (_hash, userId) => {
      seen.push(userId);
      return view;
    },
    origins: [ORIGIN],
    now: () => new Date("2026-12-22T10:00:00Z"),
  };
  return { deps, seen };
}

const post = (body: unknown) => new Request("https://f/get-job-by-token", { method: "POST", headers: { origin: ORIGIN }, body: JSON.stringify(body) });

describe("get-job-by-token", () => {
  it("een open link toont de klus, met de sessie als die er is", async () => {
    const { deps, seen } = setup({ code: "ok", status: "ok", email: "sven@rigging.nl", hasAccount: true, job: { projectName: "Zomerfestival" } }, true);
    const body = (await (await handle(post({ token: TOKEN }), deps)).json()).data;
    expect(body).toMatchObject({ state: "open", status: "ok", hasAccount: true, job: { projectName: "Zomerfestival" } });
    expect(seen).toEqual(["user-1"]);
  });

  it("een gebruikte link toont niets van de klus, alleen waar hij in de app staat", () => {
    expect(shown({ code: "token_used", bookingId: "b-1", usedAt: "2026-12-20T10:00:00Z", job: { projectName: "x" } })).toEqual({
      state: "used",
      bookingId: "b-1",
      usedAt: "2026-12-20T10:00:00Z",
      inviterName: null,
    });
    expect(shown({ code: "token_expired", inviterName: "Petra", job: { projectName: "x" } })).toEqual({ state: "expired", inviterName: "Petra" });
    expect(shown({ code: "token_blocked" })).toEqual({ state: "blocked" });
    expect(shown({ code: "iets" })).toEqual({ state: "invalid" });
  });

  it("een link die niet klopt", async () => {
    const { deps, seen } = setup({ code: "ok" });
    expect((await (await handle(post({ token: "kort" }), deps)).json()).error.code).toBe("token_invalid");
    expect(seen).toHaveLength(0);
  });
});
