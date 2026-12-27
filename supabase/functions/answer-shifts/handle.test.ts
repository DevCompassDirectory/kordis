import { describe, expect, it } from "vitest";
import type { Mail } from "../_shared/mail/send.ts";
import type { PlanningDeps, PlanningResult } from "../_shared/planning.ts";
import { callFor, makeHandle } from "./handle.ts";

const ORIGIN = "https://kordis-iota.vercel.app";
const A1 = "11111111-1111-4111-8111-111111111111";

function deps(): PlanningDeps {
  const mails: Mail[] = [];
  return {
    getUser: async () => ({ id: "sam-1", email: "sam@test.nl" }),
    hit: async () => true,
    send: async (mail) => (mails.push(mail), { sent: true }),
    mailRows: async () => [],
    origins: [ORIGIN],
    now: () => new Date("2026-12-27T10:00:00Z"),
  };
}
const post = (body: unknown) =>
  new Request("https://f/x", { method: "POST", headers: { origin: ORIGIN, authorization: "Bearer jwt" }, body: JSON.stringify(body) });

describe("answer-shifts: afmelden with a proposal (R.2, 0109)", () => {
  it("passes the proposal on to sign_off, the address in small letters", async () => {
    const calls: Array<[string, Record<string, unknown>]> = [];
    const rpc = async (fn: string, args: Record<string, unknown>): Promise<PlanningResult> => (calls.push([fn, args]), { code: "ok", proposalId: "p1", notificationIds: [] });
    const res = await (await makeHandle(rpc)(post({ action: "signOff", assignmentIds: [A1], proposal: { name: " Vera ", email: " Vera@Test.nl " } }), deps())).json();
    expect(res).toEqual({ ok: true, data: { proposalId: "p1", mailed: 0 } });
    expect(calls[0]).toEqual(["sign_off", { p_actor: "sam-1", p_assignments: [A1], p_proposal: { name: "Vera", email: "vera@test.nl" } }]);
  });

  it("signs off without a proposal as before", () => {
    expect(callFor("sam-1", { action: "signOff", assignmentIds: [A1] })).toEqual(["sign_off", { p_actor: "sam-1", p_assignments: [A1] }]);
  });

  it("refuses an address without @ before the database", async () => {
    let called = false;
    const rpc = async (): Promise<PlanningResult> => ((called = true), { code: "ok" });
    const res = await (await makeHandle(rpc)(post({ action: "signOff", assignmentIds: [A1], proposal: { name: "Vera", email: "geen adres" } }), deps())).json();
    expect(res.error.code).toBe("invalid_input");
    expect(called).toBe(false);
  });

  it("passes the reason of the database on: himself, or someone already on those shifts", async () => {
    for (const reason of ["self", "taken"]) {
      const rpc = async (): Promise<PlanningResult> => ({ code: "invalid", reason });
      const res = await (await makeHandle(rpc)(post({ action: "signOff", assignmentIds: [A1], proposal: { name: "Vera", email: "vera@test.nl" } }), deps())).json();
      expect(res.error).toEqual({ code: "invalid_input", reason });
    }
  });
});
