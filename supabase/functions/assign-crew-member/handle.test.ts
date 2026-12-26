import { describe, expect, it } from "vitest";
import type { CrewDeps, CrewResult } from "../_shared/crew.ts";
import type { CrewRequestMailRow } from "../_shared/mail/crewMails.ts";
import type { PlanningMailRow } from "../_shared/mail/planningMails.ts";
import type { Mail } from "../_shared/mail/send.ts";
import { makeHandle } from "./handle.ts";

const ORIGIN = "https://kordis-iota.vercel.app";
const NOTE = "55555555-5555-4555-8555-555555555555";
const REQUEST = "77777777-7777-4777-8777-777777777777";
const CREW = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const SLOT = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const SLOT2 = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
const PROJECT = "dddddddd-dddd-4ddd-8ddd-dddddddddddd";

const line = { name: "Opbouw", day: "2027-01-05", start: "08:00", end: "17:00", nextDay: false };
const supplier: CrewRequestMailRow = {
  notification_id: NOTE,
  kind: "crew_request_received",
  to_email: "qo@crew-c.nl",
  audience: "supplier",
  group: "crew",
  org_name: "Bedrijf A bv",
  actor_name: null,
  person_name: null,
  project_id: PROJECT,
  project_name: "Festival Noord",
  crew_request_id: REQUEST,
  first_day: "2027-01-05",
  last_day: "2027-01-07",
  shifts: [line],
};
const staff: CrewRequestMailRow = { ...supplier, audience: "staff", group: "planning", org_name: "Crew C", to_email: "qe@crew-c.nl", crew_request_id: null };

function setup(rows: CrewRequestMailRow[] = [], options: { user?: boolean } = {}) {
  const mails: Mail[] = [];
  const marked: string[] = [];
  const deps: CrewDeps = {
    getUser: async () => (options.user === false ? null : { id: "petra-1", email: "p@bedrijf-a.nl" }),
    hit: async () => true,
    send: async (mail) => (mails.push(mail), { sent: true }),
    requestRows: async (ids) => rows.filter((r) => ids.includes(r.notification_id)),
    markMailed: async (id) => void marked.push(id),
    origins: [ORIGIN],
    now: () => new Date("2026-12-26T10:00:00Z"),
  };
  return { deps, mails, marked };
}
const post = (body: unknown) =>
  new Request("https://f/x", { method: "POST", headers: { origin: ORIGIN, authorization: "Bearer jwt" }, body: JSON.stringify(body) });
const calls: Array<{ actor: string; input: unknown }> = [];
const recording = (result: CrewResult) => async (actor: string, input: unknown) => {
  calls.push({ actor, input });
  return result;
};

describe("assign-crew-member", () => {
  it("calls the database with the actor and gives back the answer, without the notification ids", async () => {
    calls.length = 0;
    const { deps } = setup([{ ...staff, kind: "shift_planned" }]);
    const res = await (await makeHandle(recording({ code: "ok", assigned: 2, notificationIds: [NOTE] }))(post({ slotIds: [SLOT, SLOT2], crewMemberId: CREW }), deps)).json();
    expect(res).toEqual({ ok: true, data: { assigned: 2, mailed: 1 } });
    expect(calls[0]).toEqual({ actor: "petra-1", input: { slotIds: [SLOT, SLOT2], crewMemberId: CREW } });
  });

  it("mails what the database notified, in the group of whoever gets it, and marks it as mailed", async () => {
    const { deps, mails, marked } = setup([{ ...staff, kind: "shift_planned" }]);
    await (await makeHandle(recording({ code: "ok", assigned: 2, notificationIds: [NOTE] }))(post({ slotIds: [SLOT, SLOT2], crewMemberId: CREW }), deps)).json();
    expect(mails.map((m) => [m.kind, m.group])).toEqual([["shift.planned", "planning"]]);
    expect(`${mails[0]!.subject} ${mails[0]!.text}`).not.toMatch(/€|euro|tarief|toeslag|prijs|\d+,\d{2}/i);
    expect(marked).toEqual([NOTE]);
  });

  it("a zzp'er who already has a job under the request: the booking goes along, so the slots go on that job", async () => {
    calls.length = 0;
    const { deps } = setup();
    const res = await (await makeHandle(recording({ code: "ok", assigned: 1, notificationIds: [] }))(post({ slotIds: [SLOT], crewMemberId: CREW, bookingId: REQUEST }), deps)).json();
    expect(res).toEqual({ ok: true, data: { assigned: 1, mailed: 0 } });
    expect(calls[0]).toEqual({ actor: "petra-1", input: { slotIds: [SLOT], crewMemberId: CREW, bookingId: REQUEST } });
    const bad = await (await makeHandle(recording({ code: "ok" }))(post({ slotIds: [SLOT], crewMemberId: CREW, bookingId: "x" }), deps)).json();
    expect(bad.error).toEqual({ code: "invalid_input", field: "bookingId" });
  });

  it("not_open is a conflict with that reason; not yours is not_found", async () => {
    const { deps } = setup();
    const res = await makeHandle(async () => ({ code: "not_open" }))(post({ slotIds: [SLOT, SLOT2], crewMemberId: CREW }), deps);
    expect(res.status).toBe(409);
    expect((await res.json()).error).toEqual({ code: "conflict", reason: "not_open" });
    expect((await makeHandle(async () => ({ code: "not_allowed" }))(post({ slotIds: [SLOT, SLOT2], crewMemberId: CREW }), deps)).status).toBe(404);
  });

  it("without a session there is nothing; a wrong input is invalid_input with the field, without a call", async () => {
    calls.length = 0;
    const { deps } = setup([], { user: false });
    expect((await makeHandle(recording({ code: "ok" }))(post({ slotIds: [SLOT, SLOT2], crewMemberId: CREW }), deps)).status).toBe(404);
    const res = await (await makeHandle(recording({ code: "ok" }))(post({ slotIds: [], crewMemberId: CREW }), setup().deps)).json();
    expect(res.error).toEqual({ code: "invalid_input", field: "slotIds" });
    expect(calls).toHaveLength(0);
  });

  it("a zzp'er whose shift goes off his job gets mail.shift.removed from planning_mail_rows, to his job", async () => {
    const { deps, mails, marked } = setup();
    const worker: PlanningMailRow = {
      notification_id: NOTE, kind: "shift_removed", to_email: "zoe@zand.nl", audience: "worker", project_id: PROJECT,
      project_name: "Festival Noord", org_name: "Crew C", booking_id: REQUEST, shift_name: "Opbouw", shift_day: "2027-01-05",
      start_time: "08:00", end_time: "17:00", next_day: false, was_start: null, was_end: null, was_next_day: null,
    };
    deps.planningRows = async (ids) => (ids.includes(NOTE) ? [worker] : []);
    const res = await (await makeHandle(async () => ({ code: "ok", notificationIds: [NOTE] }))(post({ slotIds: [SLOT], crewMemberId: CREW }), deps)).json();
    expect(res.data.mailed).toBe(1);
    expect(mails[0]!.kind).toBe("shift.removed");
    expect(mails[0]!.text).toContain(`${ORIGIN}/klussen/${REQUEST}`);
    expect(marked).toEqual([NOTE]);
  });

  it("the last shift of a zzp'er's job is a conflict with the jobs the supplier cancels first", async () => {
    const { deps } = setup();
    const res = await makeHandle(async () => ({ code: "last_shift", bookingIds: [REQUEST] }))(post({ slotIds: [SLOT], crewMemberId: CREW }), deps);
    expect(res.status).toBe(409);
    expect((await res.json()).error).toEqual({ code: "conflict", reason: "last_shift", bookingIds: [REQUEST] });
  });
});
