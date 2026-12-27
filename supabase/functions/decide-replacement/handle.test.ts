import { describe, expect, it } from "vitest";
import type { Mail } from "../_shared/mail/send.ts";
import type { PlanningMailRow } from "../_shared/mail/planningMails.ts";
import type { PlanningDeps, PlanningResult } from "../_shared/planning.ts";
import { makeHandle } from "./handle.ts";

const ORIGIN = "https://kordis-iota.vercel.app";
const PROPOSAL = "33333333-3333-4333-8333-333333333333";
const NOTE = "55555555-5555-4555-8555-555555555555";

function setup(rows: PlanningMailRow[] = [], user = true) {
  const mails: Mail[] = [];
  const deps: PlanningDeps = {
    getUser: async () => (user ? { id: "petra-1", email: "p@test.nl" } : null),
    hit: async () => true,
    send: async (mail) => (mails.push(mail), { sent: true }),
    mailRows: async (ids) => rows.filter((r) => ids.includes(r.notification_id)),
    origins: [ORIGIN],
    now: () => new Date("2026-12-27T10:00:00Z"),
  };
  return { deps, mails };
}
const post = (body: unknown) =>
  new Request("https://f/x", { method: "POST", headers: { origin: ORIGIN, authorization: "Bearer jwt" }, body: JSON.stringify(body) });

describe("decide-replacement (R.2, 0109)", () => {
  it("Uitnodigen: marks it taken and gives what the panel needs, the shifts still to come", async () => {
    const calls: Array<[string, Record<string, unknown>]> = [];
    const shifts = [{ shiftId: "s1", roleId: "r1" }];
    const rpc = async (fn: string, args: Record<string, unknown>): Promise<PlanningResult> =>
      (calls.push([fn, args]), { code: "ok", connectionId: null, email: "vera@test.nl", name: "Vera", projectId: "p1", shifts });
    const { deps } = setup();
    const res = await (await makeHandle(rpc)(post({ proposalId: PROPOSAL, decision: "take" }), deps)).json();
    expect(calls[0]).toEqual(["take_replacement", { p_actor: "petra-1", p_proposal: PROPOSAL }]);
    expect(res).toEqual({ ok: true, data: { result: "taken", connectionId: null, email: "vera@test.nl", name: "Vera", projectId: "p1", shifts, mailed: 0 } });
  });

  it("Dit keer niet: tells whoever proposed, by mail", async () => {
    const row: PlanningMailRow = {
      notification_id: NOTE, kind: "replacement_declined", to_email: "sam@test.nl", audience: "worker", project_id: "p1",
      project_name: "Zomerfestival", org_name: "A Licht", booking_id: "b1", shift_name: "", shift_day: "", start_time: "",
      end_time: "", next_day: false, was_start: null, was_end: null, was_next_day: null, person_name: "Sam", shifts: [],
    };
    const calls: string[] = [];
    const rpc = async (fn: string): Promise<PlanningResult> => (calls.push(fn), { code: "ok", notificationIds: [NOTE] });
    const { deps, mails } = setup([row]);
    const res = await (await makeHandle(rpc)(post({ proposalId: PROPOSAL, decision: "decline" }), deps)).json();
    expect(calls).toEqual(["decline_replacement"]);
    expect(res).toEqual({ ok: true, data: { result: "declined", mailed: 1 } });
    expect(mails[0]!.kind).toBe("replacement.declined");
  });

  it("a proposal that was decided or whose shifts began, gives its reason", async () => {
    const { deps } = setup();
    for (const reason of ["decided", "lapsed"]) {
      const rpc = async (): Promise<PlanningResult> => ({ code: "conflict", reason });
      expect((await (await makeHandle(rpc)(post({ proposalId: PROPOSAL, decision: "take" }), deps)).json()).error).toEqual({ code: "conflict", reason });
    }
  });

  it("someone who may not decide, or no session", async () => {
    const rpc = async (): Promise<PlanningResult> => ({ code: "not_found" });
    expect((await (await makeHandle(rpc)(post({ proposalId: PROPOSAL, decision: "take" }), setup().deps)).json()).error).toEqual({ code: "not_found" });
    expect((await makeHandle(rpc)(post({ proposalId: PROPOSAL, decision: "take" }), setup([], false).deps)).status).toBe(404);
    expect((await (await makeHandle(rpc)(post({ proposalId: PROPOSAL, decision: "maybe" }), setup().deps)).json()).error.code).toBe("invalid_input");
  });
});
