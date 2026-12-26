import { describe, expect, it } from "vitest";
import type { CrewDeps, CrewResult } from "../_shared/crew.ts";
import type { CrewRequestMailRow } from "../_shared/mail/crewMails.ts";
import type { Mail } from "../_shared/mail/send.ts";
import { makeHandle } from "./handle.ts";

const ORIGIN = "https://kordis-iota.vercel.app";
const SHIFT = "33333333-3333-4333-8333-333333333333";
const NOTE = "55555555-5555-4555-8555-555555555555";
const REQUEST = "77777777-7777-4777-8777-777777777777";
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

describe("respond-to-crew-shift-change", () => {
  it("calls the database with the actor and gives back the answer, without the notification ids", async () => {
    calls.length = 0;
    const { deps } = setup([{ ...staff, kind: "shift_changed" }]);
    const res = await (await makeHandle(recording({ code: "ok", notificationIds: [NOTE] }))(post({ requestId: REQUEST, shiftId: SHIFT }), deps)).json();
    expect(res).toEqual({ ok: true, data: { mailed: 1 } });
    expect(calls[0]).toEqual({ actor: "petra-1", input: { requestId: REQUEST, shiftId: SHIFT } });
  });

  it("mails what the database notified, in the group of whoever gets it, and marks it as mailed", async () => {
    const { deps, mails, marked } = setup([{ ...staff, kind: "shift_changed" }]);
    await (await makeHandle(recording({ code: "ok", notificationIds: [NOTE] }))(post({ requestId: REQUEST, shiftId: SHIFT }), deps)).json();
    expect(mails.map((m) => [m.kind, m.group])).toEqual([["shift.changedStaff", "planning"]]);
    expect(`${mails[0]!.subject} ${mails[0]!.text}`).not.toMatch(/€|euro|tarief|toeslag|prijs|\d+,\d{2}/i);
    expect(marked).toEqual([NOTE]);
  });

  it("started is a conflict with that reason; not yours is not_found", async () => {
    const { deps } = setup();
    const res = await makeHandle(async () => ({ code: "started" }))(post({ requestId: REQUEST, shiftId: SHIFT }), deps);
    expect(res.status).toBe(409);
    expect((await res.json()).error).toEqual({ code: "conflict", reason: "started" });
    expect((await makeHandle(async () => ({ code: "not_allowed" }))(post({ requestId: REQUEST, shiftId: SHIFT }), deps)).status).toBe(404);
  });

  it("without a session there is nothing; a wrong input is invalid_input with the field, without a call", async () => {
    calls.length = 0;
    const { deps } = setup([], { user: false });
    expect((await makeHandle(recording({ code: "ok" }))(post({ requestId: REQUEST, shiftId: SHIFT }), deps)).status).toBe(404);
    const res = await (await makeHandle(recording({ code: "ok" }))(post({ requestId: REQUEST }), setup().deps)).json();
    expect(res.error).toEqual({ code: "invalid_input", field: "shiftId" });
    expect(calls).toHaveLength(0);
  });
});
