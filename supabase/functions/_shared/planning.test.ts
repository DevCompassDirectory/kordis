import { describe, expect, it } from "vitest";
import type { PlanningMailRow } from "./mail/planningMails.ts";
import type { Mail } from "./mail/send.ts";
import { type PlanningDeps, type PlanningResult, planningError } from "./planning.ts";
import { makeHandle as makeCopy } from "../copy-shifts/handle.ts";
import { makeHandle as makeRemove } from "../remove-shift/handle.ts";
import { makeHandle as makeSave } from "../save-shift/handle.ts";

const ORIGIN = "https://kordis-iota.vercel.app";
const PROJECT = "11111111-1111-4111-8111-111111111111";
const SHIFT = "22222222-2222-4222-8222-222222222222";
const ROLE = "33333333-3333-4333-8333-333333333333";

const row: PlanningMailRow = {
  notification_id: "44444444-4444-4444-8444-444444444444", kind: "shift_changed", to_email: "e@licht.nl", audience: "staff",
  project_id: PROJECT, project_name: "Zomerfestival", org_name: "A Licht", booking_id: null, shift_name: "Opbouw",
  shift_day: "2027-03-03", start_time: "09:00", end_time: "17:00", next_day: false, was_start: null, was_end: null, was_next_day: null,
};

function setup(options: { user?: boolean; mailFails?: boolean } = {}) {
  const mails: Mail[] = [];
  const marked: string[] = [];
  const deps: PlanningDeps = {
    getUser: async () => (options.user === false ? null : { id: "planner-1", email: "p@licht.nl" }),
    hit: async () => true,
    send: async (mail) => {
      if (options.mailFails) throw new Error("down");
      mails.push(mail);
      return { sent: true };
    },
    mailRows: async (ids) => (ids.length ? [row] : []),
    markMailed: async (id) => {
      marked.push(id);
    },
    origins: [ORIGIN],
    now: () => new Date("2026-12-24T10:00:00Z"),
  };
  return { deps, mails, marked };
}
const post = (body: unknown) =>
  new Request("https://f/x", { method: "POST", headers: { origin: ORIGIN, authorization: "Bearer jwt" }, body: JSON.stringify(body) });
const shift = { projectId: PROJECT, day: "2027-03-03", name: "Opbouw", startsAt: "09:00", endsAt: "17:00", needs: [{ roleId: ROLE, count: 2 }] };

describe("save-shift", () => {
  it("saves with the actor of the session, mails whoever stands on it, and marks the mail", async () => {
    const calls: unknown[] = [];
    const handle = makeSave(async (actor, input) => {
      calls.push({ actor, input });
      return { code: "ok", shiftId: SHIFT, notificationIds: [row.notification_id] } satisfies PlanningResult;
    });
    const { deps, mails, marked } = setup();
    const res = await (await handle(post(shift), deps)).json();
    expect(res).toEqual({ ok: true, data: { shiftId: SHIFT, mailed: 1 } });
    expect(calls[0]).toMatchObject({ actor: "planner-1", input: { shiftId: null, name: "Opbouw" } });
    expect(mails[0]!.kind).toBe("shift.changedStaff");
    expect(marked).toEqual([row.notification_id]);
  });

  it("refuses a shift whose end is its start, and a count of nothing", async () => {
    const handle = makeSave(async () => ({ code: "ok" }));
    const { deps } = setup();
    expect((await (await handle(post({ ...shift, endsAt: "09:00" }), deps)).json()).error).toEqual({ code: "invalid_input", field: "endsAt" });
    expect((await handle(post({ ...shift, needs: [{ roleId: ROLE, count: 0 }] }), deps)).status).toBe(400);
  });

  it("allows a shift past midnight", async () => {
    const handle = makeSave(async () => ({ code: "ok", shiftId: SHIFT, notificationIds: [] }));
    const { deps } = setup();
    expect((await handle(post({ ...shift, startsAt: "18:00", endsAt: "02:00" }), deps)).status).toBe(200);
  });

  it("answers in the words of the browser, and a failing mail does not stop it", async () => {
    const { deps } = setup({ mailFails: true });
    const handle = makeSave(async () => ({ code: "ok", shiftId: SHIFT, notificationIds: [row.notification_id] }));
    expect((await (await handle(post(shift), deps)).json()).data).toEqual({ shiftId: SHIFT, mailed: 0 });
    for (const [db, browser] of [["not_allowed", "not_found"], ["closed", "locked"], ["outside_period", "conflict"]] as const) {
      const failing = makeSave(async () => ({ code: db }));
      expect((await (await failing(post(shift), deps)).json()).error.code).toBe(browser);
    }
  });

  it("needs a session", async () => {
    const { deps } = setup({ user: false });
    expect((await makeSave(async () => ({ code: "ok" }))(post(shift), deps)).status).toBe(404);
  });
});

describe("copy-shifts and remove-shift", () => {
  it("copies to the chosen days and says how many", async () => {
    const handle = makeCopy(async () => ({ code: "ok", made: 3 }));
    const { deps } = setup();
    expect((await (await handle(post({ shiftIds: [SHIFT], days: ["2027-03-04"] }), deps)).json()).data).toEqual({ made: 3, mailed: 0 });
    expect((await handle(post({ shiftIds: [], days: ["2027-03-04"] }), deps)).status).toBe(400);
  });

  it("removes and mails, or says it is the last shift of a job", async () => {
    const { deps, mails } = setup();
    const removed = await makeRemove(async () => ({ code: "ok", notificationIds: [row.notification_id] }))(post({ shiftId: SHIFT }), deps);
    expect((await removed.json()).data).toEqual({ mailed: 1 });
    expect(mails).toHaveLength(1);
    const last = await makeRemove(async () => ({ code: "last_shift", bookingIds: ["b"] }))(post({ shiftId: SHIFT }), deps);
    expect((await last.json()).error).toEqual({ code: "conflict", reason: "last_shift" });
  });

  it("maps every code of the database", () => {
    expect(planningError("invalid")).toEqual({ code: "invalid_input" });
    expect(planningError("something_new")).toEqual({ code: "unavailable" });
  });
});
