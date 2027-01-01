import { describe, expect, it } from "vitest";
import type { CrewRequestMailRow } from "./mail/crewMails.ts";
import type { PlanningMailRow } from "./mail/planningMails.ts";
import type { Mail } from "./mail/send.ts";
import { type PlanningDeps, type PlanningResult, planningError } from "./planning.ts";
import { makeHandle as makeCopy } from "../copy-shifts/handle.ts";
import { makeHandle as makeChange } from "../change-schedule/handle.ts";
import { makeHandle as makeSave } from "../save-shift/handle.ts";
import { makeHandle as makeAdd } from "../add-booking-shifts/handle.ts";
import { makeHandle as makeClear } from "../clear-assignment/handle.ts";
import { makeHandle as makeConfirm } from "../confirm-planning/handle.ts";
import { makeHandle as makePlan } from "../plan-member/handle.ts";
import { makeHandle as makeRole } from "../set-assignment-role/handle.ts";
import { makeHandle as makeAnswer } from "../answer-shifts/handle.ts";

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

  it("answers as soon as the change stands, and the mails go after it", async () => {
    const handle = makeSave(async () => ({ code: "ok", shiftId: SHIFT, notificationIds: [row.notification_id] }) satisfies PlanningResult);
    const { deps, mails } = setup();
    const later: Promise<unknown>[] = [];
    deps.waitUntil = (promise) => void later.push(promise);
    let release = () => {};
    const held = new Promise<void>((resolve) => (release = resolve));
    deps.mailRows = async (ids) => (await held, ids.length ? [row] : []);
    const res = await (await handle(post(shift), deps)).json();
    expect(res).toEqual({ ok: true, data: { shiftId: SHIFT } });
    expect(mails).toHaveLength(0);
    release();
    await Promise.all(later);
    expect(mails.map((m) => m.kind)).toEqual(["shift.changedStaff"]);
  });

  it("refuses a shift whose end is its start, and a count of nothing", async () => {
    const handle = makeSave(async () => ({ code: "ok" }));
    const { deps } = setup();
    expect((await (await handle(post({ ...shift, endsAt: "09:00" }), deps)).json()).error).toEqual({ code: "invalid_input", field: "endsAt" });
    expect((await handle(post({ ...shift, needs: [{ roleId: ROLE, count: 0 }] }), deps)).status).toBe(400);
  });

  it("puts a new shift on several days, a change on one, and says when it stands there already", async () => {
    const handle = makeSave(async (_, input) => (input.days ? { code: "ok", shiftIds: [SHIFT], notificationIds: [] } : { code: "exists", shiftId: SHIFT }));
    const { deps, mails } = setup();
    const { day, ...rest } = shift;
    expect((await (await handle(post({ ...rest, days: [day] }), deps)).json()).data).toEqual({ shiftIds: [SHIFT], mailed: 0 });
    expect(mails).toEqual([]);
    expect((await (await handle(post(shift), deps)).json()).error).toEqual({ code: "conflict", reason: "exists" });
    expect((await handle(post({ ...rest, shiftId: SHIFT, days: [day] }), deps)).status).toBe(400);
    expect((await handle(post(rest), deps)).status).toBe(400);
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
  it("also mails a crew request: the supplier gets Bekijk wijziging with Was and Wordt (crew_request_mail_rows)", async () => {
    const crew: CrewRequestMailRow = {
      notification_id: "77777777-7777-4777-8777-777777777777", kind: "crew_request_shift_changed", to_email: "qo@crew-c.nl",
      audience: "supplier", group: "crew", org_name: "A Licht", actor_name: null, person_name: null, project_id: PROJECT,
      project_name: "Zomerfestival", crew_request_id: "88888888-8888-4888-8888-888888888888", first_day: "2027-03-03",
      last_day: "2027-03-03", shifts: [{ name: "Opbouw", day: "2027-03-03", start: "10:00", end: "18:00", nextDay: false, wasStart: "09:00", wasEnd: "17:00", wasNextDay: false }],
    };
    const { deps, mails, marked } = setup();
    deps.mailRows = async () => [];
    deps.crewRows = async (ids) => (ids.includes(crew.notification_id) ? [crew] : []);
    const handle = makeSave(async () => ({ code: "ok", shiftId: SHIFT, notificationIds: [crew.notification_id] }));
    expect((await (await handle(post(shift), deps)).json()).data).toEqual({ shiftId: SHIFT, mailed: 1 });
    expect(mails.map((m) => [m.kind, m.group])).toEqual([["crew.shiftChanged", "crew"]]);
    expect(mails[0]!.text).toContain("Was: Opbouw, 09:00 tot 17:00");
    expect(marked).toEqual([crew.notification_id]);
  });
});

describe("copy-shifts", () => {
  it("copies to the chosen days and says how many", async () => {
    const handle = makeCopy(async () => ({ code: "ok", made: 3 }));
    const { deps } = setup();
    expect((await (await handle(post({ shiftIds: [SHIFT], days: ["2027-03-04"] }), deps)).json()).data).toEqual({ made: 3, mailed: 0 });
    expect((await handle(post({ shiftIds: [], days: ["2027-03-04"] }), deps)).status).toBe(400);
  });

  it("maps every code of the database", () => {
    expect(planningError("invalid")).toEqual({ code: "invalid_input" });
    // Planning bevestigen on an option (0119).
    expect(planningError("option")).toEqual({ code: "conflict", reason: "option" });
    expect(planningError("no_yes")).toEqual({ code: "conflict", reason: "no_yes" });
    expect(planningError("something_new")).toEqual({ code: "unavailable" });
  });
});

describe("change-schedule", () => {
  const line = (day: string) => ({ name: "Opbouw", day, start: "09:00", end: "17:00", nextDay: false });
  const person = (group: string, email: string, extra = {}) => ({
    group, emails: [email], bookingId: null, inquiryId: null, requestId: null, hasAccount: true, last: false,
    was: line("2027-03-03"), becomes: line("2027-03-10"), ...extra,
  });
  const period = { projectId: PROJECT, startsOn: "2027-03-10", endsOn: "2027-03-12" };
  const run = async (people: unknown[], body = {}) => {
    const { deps, mails } = setup();
    const calls: unknown[][] = [];
    const handle = makeChange(async (...args) => {
      calls.push(args);
      return { code: "ok", orgName: "A Licht", projectName: "Zomerfestival", people, notificationIds: [] };
    });
    const res = await handle(post({ ...period, ...body }), deps);
    return { res, mails, calls };
  };

  it("sends one mail per person with was and wordt, the note, and the way to answer", async () => {
    const { res, mails, calls } = await run([
      person("worker", "s@z.nl", { bookingId: "b1" }),
      person("open", "s@z.nl", { inquiryId: "i1", was: line("2027-03-04"), becomes: line("2027-03-11") }),
      person("no", "n@z.nl", { inquiryId: "i1" }),
      person("invited", "nieuw@z.nl", { bookingId: "b2", hasAccount: false }),
      person("staff", "e@licht.nl"),
    ], { moves: [{ shiftId: SHIFT, day: "2027-03-10" }], note: "De vergunning schuift op" });
    expect((await res.json()).data).toEqual({ mailed: 4 });
    expect(mails.map((m) => [m.to, m.kind])).toEqual([
      ["s@z.nl", "change.ask"], ["n@z.nl", "change.askNo"], ["nieuw@z.nl", "change.invited"], ["e@licht.nl", "change.staff"],
    ]);
    expect(mails[0]!.text).toContain("Was: 3 maart 2027: Opbouw, 09:00 tot 17:00\nWordt: 10 maart 2027: Opbouw, 09:00 tot 17:00");
    expect(mails[0]!.text).toContain("4 maart 2027");
    expect(mails[0]!.text).toContain("Uitvragen");
    expect(mails[0]!.text).toContain(`${ORIGIN}/klussen/b1`);
    expect(mails[1]!.text).toContain(`${ORIGIN}/mijn-uitvragen/i1`);
    expect(mails[2]!.text).toContain("link uit je uitnodiging");
    expect(mails[2]!.text).not.toContain("/klussen/");
    for (const m of mails) expect(m.text).toContain("Bericht van A Licht: De vergunning schuift op");
    // Who is asked always gets it; only the message to staff can be turned off.
    expect(mails.map((m) => m.group)).toEqual([undefined, undefined, undefined, "planning"]);
    expect(calls[0]![0]).toBe("planner-1");
    expect(calls[0]![2]).toBe("De vergunning schuift op");
  });

  it("says that a shift drops, that a whole job drops, and once per shift to a supplier", async () => {
    const gone = { becomes: null };
    const { mails, calls } = await run([
      person("worker", "s@z.nl", { bookingId: "b1", ...gone }),
      person("worker", "l@z.nl", { bookingId: "b2", last: true, ...gone }),
      person("crew", "c@crew.nl", { requestId: "q1", ...gone }),
      person("crew", "c@crew.nl", { requestId: "q1", ...gone }),
      person("yes", "j@z.nl", { inquiryId: "i1", ...gone }),
      person("yes", "j@z.nl", { inquiryId: "i1", was: line("2027-03-04"), ...gone }),
    ], { drops: [SHIFT] });
    expect(mails.map((m) => [m.to, m.kind, m.group])).toEqual([
      ["s@z.nl", "change.dropped", "planning"], ["l@z.nl", "change.cancelled", "booking"],
      ["c@crew.nl", "change.dropped", "crew"], ["j@z.nl", "change.droppedMany", "inquiry"],
    ]);
    expect(mails[2]!.text.match(/Opbouw/g)).toHaveLength(1);
    expect(mails[3]!.text).toContain("niet meer op te antwoorden");
    expect(calls[0]![2]).toBe("De shifts van deze klus vervallen.");
  });

  it("passes what the database refuses, and refuses a period that ends before it starts", async () => {
    const { deps, mails } = setup();
    for (const reason of ["last_shift", "started", "exists", "outside_period"]) {
      const res = await makeChange(async () => ({ code: reason }))(post(period), deps);
      expect((await res.json()).error).toEqual({ code: "conflict", reason });
    }
    expect((await makeChange(async () => ({ code: "ok" }))(post({ ...period, endsOn: "2027-03-01" }), deps)).status).toBe(400);
    expect(mails).toEqual([]);
  });
});

describe("the functions of Inhuur", () => {
  const MEMBER = "55555555-5555-4555-8555-555555555555";
  const ASSIGNMENT = "66666666-6666-4666-8666-666666666666";
  const slots = [{ shiftId: SHIFT, roleId: ROLE }];

  it("plans a medewerker with the actor of the session and mails him", async () => {
    const calls: unknown[] = [];
    const handle = makePlan(async (actor, input) => {
      calls.push({ actor, input });
      return { code: "ok", planned: 1, notificationIds: [row.notification_id] };
    });
    const { deps, mails } = setup();
    expect((await (await handle(post({ memberId: MEMBER, slots }), deps)).json()).data).toEqual({ planned: 1, mailed: 1 });
    expect(calls[0]).toEqual({ actor: "planner-1", input: { memberId: MEMBER, slots } });
    expect(mails).toHaveLength(1);
    expect((await handle(post({ memberId: MEMBER, slots: [] }), deps)).status).toBe(400);
  });

  it("says when clearing is the last shift of a job, or a crew slot", async () => {
    const { deps } = setup();
    for (const reason of ["last_shift", "crew_slot"]) {
      const res = await makeClear(async () => ({ code: reason }))(post({ assignmentIds: [ASSIGNMENT] }), deps);
      expect((await res.json()).error).toEqual({ code: "conflict", reason });
    }
    const ok = await makeClear(async () => ({ code: "ok", notificationIds: [] }))(post({ assignmentIds: [ASSIGNMENT] }), deps);
    expect((await ok.json()).data).toEqual({ cleared: 0, mailed: 0 });
  });

  it("Afmelden for three shifts of one job is one mail with the three shifts; every notification counts as mailed", async () => {
    const { deps, mails, marked } = setup();
    const gone = (id: string, day: string): PlanningMailRow => ({
      ...row, notification_id: id, kind: "shift_removed", audience: "worker", to_email: "z@zzp.nl", booking_id: "b1", shift_day: day,
    });
    deps.mailRows = async () => [gone("n1", "2027-03-03"), gone("n2", "2027-03-04"), gone("n3", "2027-03-05"), { ...row, kind: "shift_removed", notification_id: "n4" }];
    const handle = makeClear(async () => ({ code: "ok", cleared: 3, notificationIds: ["n1", "n2", "n3", "n4"] }));
    const body = (await (await handle(post({ assignmentIds: [ASSIGNMENT, SHIFT] }), deps)).json()).data;
    expect(body).toEqual({ cleared: 3, mailed: 2 });
    const toZzp = mails.filter((m) => m.to === "z@zzp.nl");
    expect(toZzp).toHaveLength(1);
    expect(toZzp[0]!.subject).toBe("Shifts van je klus op Zomerfestival zijn vervallen");
    expect(mails.find((m) => m.to === "e@licht.nl")?.subject).toBe("Een shift op Zomerfestival is vervallen");
    expect([...marked].sort()).toEqual(["n1", "n2", "n3", "n4"]);
  });

  it("Van de plek halen passes tell false; a firm place says firm", async () => {
    const { deps } = setup();
    const calls: unknown[] = [];
    const handle = makeClear(async (_actor, input) => {
      calls.push(input);
      return input.tell === false ? { code: "firm" } : { code: "ok", notificationIds: [] };
    });
    expect((await (await handle(post({ assignmentIds: [ASSIGNMENT], tell: false }), deps)).json()).error).toEqual({ code: "conflict", reason: "firm" });
    expect((await handle(post({ assignmentIds: [ASSIGNMENT, SHIFT] }), deps)).status).toBe(200);
    expect(calls).toEqual([{ assignmentIds: [ASSIGNMENT], tell: false }, { assignmentIds: [ASSIGNMENT, SHIFT] }]);
  });

  it("Vastleggen mails each new job and then the documents to sign; a job he had already gets no documents", async () => {
    const { deps, mails } = setup();
    const issued: string[] = [];
    const jobs = [
      { bookingId: "77777777-7777-4777-8777-777777777777", created: true, email: "z@zzp.nl", orgName: "Dijkman Events", projectName: "Zomerfestival",
        shifts: [{ day: "2027-03-03", start: "09:00", end: "17:00", name: "Opbouw", nextDay: false, roleName: "Rigger" }] },
      { bookingId: "88888888-8888-4888-8888-888888888888", created: false, email: "y@zzp.nl", orgName: "Dijkman Events", projectName: "Zomerfestival", shifts: [] },
    ];
    const handle = makeConfirm(async () => ({ code: "ok", confirmed: 2, noTerms: 1, notNeeded: 3, jobs, notificationIds: [] }), {
      pendingSignatures: async (bookingId) => (bookingId === jobs[0]!.bookingId ? ["sig-1"] : ["sig-2"]),
      issueSignature: async (requestId) => {
        issued.push(requestId);
        return { code: "ok", email: "z@zzp.nl", title: "Opdrachtbevestiging", orgName: "Dijkman Events" };
      },
      newToken: () => "link",
    });
    const body = (await (await handle(post({ projectId: PROJECT, assignmentIds: [ASSIGNMENT] }), deps)).json()).data;
    expect(body).toEqual({ confirmed: 2, noTerms: 1, notNeeded: 3, mailed: 3 });
    expect(mails.map((m) => m.to)).toEqual(["z@zzp.nl", "y@zzp.nl", "z@zzp.nl"]);
    expect(issued).toEqual(["sig-1"]);
    expect((await makeConfirm(async () => ({ code: "cannot_hire" }))(post({ projectId: PROJECT }), deps)).status).toBe(403);
  });

  it("confirms, sets a role and adds shifts to a job", async () => {
    const { deps } = setup();
    expect((await makeConfirm(async () => ({ code: "ok", notificationIds: [] }))(post({ projectId: PROJECT }), deps)).status).toBe(200);
    expect((await makeRole(async () => ({ code: "ok" }))(post({ assignmentId: ASSIGNMENT, roleId: ROLE }), deps)).status).toBe(200);
    const added = await makeAdd(async () => ({ code: "ok", added: 1, notificationIds: [] }))(post({ bookingId: ASSIGNMENT, slots }), deps);
    expect((await added.json()).data).toEqual({ added: 1, mailed: 0 });
    expect((await makeConfirm(async () => ({ code: "not_allowed" }))(post({ projectId: PROJECT }), deps)).status).toBe(404);
  });
});

describe("answer-shifts", () => {
  const BOOKING = "55555555-5555-4555-8555-555555555555";
  const calls: Array<[string, Record<string, unknown>]> = [];
  const handle = makeAnswer(async (fn, args) => {
    calls.push([fn, args]);
    if (fn === "answer_shift_change" && args.p_accept === false) return { code: "last_shift" };
    return { code: "ok", notificationIds: ["n1"], ...(fn === "propose_shift_times" ? { proposalId: "p1" } : {}) };
  });

  it("calls the write function of each action with the actor of the session", async () => {
    const { deps } = setup();
    calls.length = 0;
    expect((await handle(post({ action: "answer", bookingId: BOOKING, accept: [SHIFT], decline: [] }), deps)).status).toBe(200);
    expect((await handle(post({ action: "signOff", assignmentIds: [SHIFT] }), deps)).status).toBe(200);
    expect((await handle(post({ action: "keep", assignmentId: SHIFT }), deps)).status).toBe(200);
    expect(calls.map(([fn]) => fn)).toEqual(["answer_booking_shifts", "sign_off", "keep_assignment"]);
    expect(calls.every(([, args]) => args.p_actor === "planner-1")).toBe(true);
  });

  it("gives the proposal back, and says when the last shift cannot go", async () => {
    const { deps } = setup();
    const proposed = await handle(post({ action: "propose", bookingId: BOOKING, lines: [{ shiftId: SHIFT, kind: "times", starts: "2027-03-03T09:00:00+01:00", ends: "2027-03-03T17:00:00+01:00" }] }), deps);
    expect(await proposed.json()).toMatchObject({ data: { proposalId: "p1" } });
    const last = await handle(post({ action: "change", assignmentId: SHIFT, accept: false }), deps);
    expect(await last.json()).toMatchObject({ error: { code: "conflict", reason: "last_shift" } });
  });

  it("a day he misses goes along in his proposal, without a shift (P.21)", async () => {
    const { deps } = setup();
    calls.length = 0;
    const lines = [{ kind: "day", day: "2027-03-04", starts: "2027-03-04T20:00:00+01:00", ends: "2027-03-04T23:00:00+01:00" }];
    expect((await handle(post({ action: "propose", bookingId: BOOKING, lines }), deps)).status).toBe(200);
    expect(calls).toEqual([["propose_shift_times", { p_actor: "planner-1", p_booking: BOOKING, p_lines: lines }]]);
    expect((await handle(post({ action: "propose", bookingId: BOOKING, lines: [{ kind: "day", day: "4 maart", starts: lines[0]!.starts, ends: lines[0]!.ends }] }), deps)).status).toBe(400);
  });

  it("a counter-proposal of the planner: only times, to counter_shift_proposal", async () => {
    const { deps } = setup();
    calls.length = 0;
    const lines = [{ shiftId: SHIFT, kind: "times", starts: "2027-03-03T10:00:00+01:00", ends: "2027-03-03T18:00:00+01:00" }];
    expect((await handle(post({ action: "counter", proposalId: BOOKING, lines }), deps)).status).toBe(200);
    expect(calls).toEqual([["counter_shift_proposal", { p_actor: "planner-1", p_proposal: BOOKING, p_lines: lines }]]);
    expect((await handle(post({ action: "counter", proposalId: BOOKING, lines: [{ shiftId: SHIFT, kind: "cannot" }] }), deps)).status).toBe(400);
    expect((await handle(post({ action: "counter", proposalId: BOOKING, lines: [] }), deps)).status).toBe(400);
  });

  it("refuses an unknown action and a sign-off without shifts", async () => {
    const { deps } = setup();
    expect((await handle(post({ action: "approve", assignmentId: SHIFT }), deps)).status).toBe(400);
    expect((await handle(post({ action: "signOff", assignmentIds: [] }), deps)).status).toBe(400);
  });

  describe("a job of a zzp'er under a crew request (0085)", () => {
    const REQUEST = "88888888-8888-4888-8888-888888888888";
    const toSupplier: CrewRequestMailRow = {
      notification_id: "n-declined", kind: "job_declined", to_email: "qo@crew-c.nl", audience: "supplier", group: "crew",
      org_name: "A Licht", actor_name: null, person_name: "Zoe Zand", project_id: PROJECT, project_name: "Zomerfestival",
      crew_request_id: REQUEST, first_day: "2027-03-03", last_day: "2027-03-03", shifts: [],
    };

    it("no to every shift while the job is only sent: declined, and the supplier gets mail.crew.jobDeclined", async () => {
      const { deps, mails, marked } = setup();
      deps.mailRows = async () => [];
      deps.crewRows = async (ids) => (ids.includes("n-declined") ? [toSupplier] : []);
      const crew = makeAnswer(async () => ({ code: "ok", declined: true, notificationIds: ["n-declined"] }));
      const res = await crew(post({ action: "answer", bookingId: BOOKING, accept: [], decline: [SHIFT] }), deps);
      expect(await res.json()).toEqual({ ok: true, data: { declined: true, mailed: 1 } });
      expect(mails.map((m) => [m.kind, m.group])).toEqual([["crew.jobDeclined", "crew"]]);
      expect(mails[0]!.text).toContain(`/aanvragen/${REQUEST}`);
      expect(marked).toEqual(["n-declined"]);
    });

    it("a yes on new times and shifts added: the worker rows of planning_mail_rows and the supplier rows both go", async () => {
      const { deps, mails } = setup();
      const worker: PlanningMailRow = { ...row, notification_id: "n-added", kind: "shift_added", audience: "worker", booking_id: BOOKING, shifts: [] };
      deps.mailRows = async (ids) => (ids.includes("n-added") ? [worker] : []);
      deps.crewRows = async (ids) =>
        ids.includes("n-times")
          ? [{ ...toSupplier, notification_id: "n-times", kind: "shift_times_declined", shifts: [{ name: "Opbouw", day: "2027-03-03", start: "10:00", end: "18:00", nextDay: false }] }]
          : [];
      const crew = makeAnswer(async () => ({ code: "ok", notificationIds: ["n-added", "n-times"] }));
      const res = await crew(post({ action: "answer", bookingId: BOOKING, accept: [SHIFT], decline: [] }), deps);
      expect(await res.json()).toEqual({ ok: true, data: { mailed: 2 } });
      expect(mails.map((m) => m.kind)).toEqual(["shift.added", "crew.timesDeclined"]);
    });

    it("the codes of answer_crew_job_shifts in the words of the browser", async () => {
      const { deps } = setup();
      for (const [db, error] of [
        ["not_allowed", { code: "not_found" }],
        ["wrong_state", { code: "conflict", reason: "wrong_state" }],
        ["invalid", { code: "invalid_input" }],
        ["started", { code: "conflict", reason: "started" }],
        ["last_shift", { code: "conflict", reason: "last_shift" }],
      ] as const) {
        const crew = makeAnswer(async () => ({ code: db }));
        expect((await (await crew(post({ action: "answer", bookingId: BOOKING, accept: [], decline: [SHIFT] }), deps)).json()).error).toEqual(error);
      }
    });
  });
});
