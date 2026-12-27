import { describe, expect, it } from "vitest";
import { paths as routes } from "../../../../src/core/routing/paths.ts";
import { type PlanningMailRow, planningMail, planningPaths, shiftChangedReminderMail, shiftRow } from "./planningMails.ts";
import { mailGroup } from "./send.ts";

const base: PlanningMailRow = {
  notification_id: "00000000-0000-0000-0000-000000000001",
  kind: "shift_changed",
  to_email: "e@test.nl",
  audience: "staff",
  project_id: "00000000-0000-0000-0000-000000000002",
  project_name: "Zomerfestival",
  org_name: "A Licht",
  booking_id: null,
  shift_name: "Opbouw",
  shift_day: "2027-03-03",
  start_time: "09:00",
  end_time: "17:00",
  next_day: false,
  was_start: null,
  was_end: null,
  was_next_day: null,
};

describe("the mails of Planning", () => {
  it("keeps the paths equal to the register", () => {
    expect(routes.job.path).toBe(`${planningPaths.myJob}:id`);
    expect(routes.agenda.path).toBe(planningPaths.agenda);
  });

  it("writes a shift past midnight as the next day", () => {
    expect(shiftRow("Afbouw", "22:00", "04:00", true)).toBe("Afbouw, 22:00 tot 04:00 de volgende dag");
    expect(shiftRow("Opbouw", "08:00", "17:00", false)).toBe("Opbouw, 08:00 tot 17:00");
  });

  it("gives an employee the new times and the way to his agenda", () => {
    const mail = planningMail("https://kordis.nl", base);
    expect(mail?.kind).toBe("shift.changedStaff");
    expect(mail?.text).toContain("Opbouw, 09:00 tot 17:00");
    expect(mail?.text).toContain("https://kordis.nl/agenda");
  });

  it("gives a zzp'er the old and the new times and the way to his job", () => {
    const mail = planningMail("https://kordis.nl", {
      ...base, kind: "shift_change_proposed", audience: "worker",
      booking_id: "00000000-0000-0000-0000-000000000003", was_start: "08:00", was_end: "17:00", was_next_day: false,
    });
    expect(mail?.kind).toBe("shift.changed");
    expect(mail?.text).toContain("Was: Opbouw, 08:00 tot 17:00");
    expect(mail?.text).toContain("Wordt: Opbouw, 09:00 tot 17:00");
    expect(mail?.text).toContain("https://kordis.nl/klussen/00000000-0000-0000-0000-000000000003");
  });

  it("names the removed shift with its day", () => {
    const worker = planningMail("https://kordis.nl", { ...base, kind: "shift_removed", audience: "worker", booking_id: "b" });
    const staff = planningMail("https://kordis.nl", { ...base, kind: "shift_removed" });
    expect(worker?.kind).toBe("shift.removed");
    expect(staff?.kind).toBe("shift.removedStaff");
    expect(staff?.text).toContain("Opbouw op 3 maart");
  });

  it("has no mail for a kind it does not know, and never a price", () => {
    expect(planningMail("https://kordis.nl", { ...base, kind: "crew_request_new" })).toBeNull();
    for (const kind of ["shift_changed", "shift_change_proposed", "shift_removed"]) {
      expect(planningMail("https://kordis.nl", { ...base, kind })?.text).not.toMatch(/€|euro|tarief/i);
    }
  });

  it("puts the mails in the group Planning of the preferences", () => {
    for (const kind of ["shift.changed", "shift.changedStaff", "shift.removed", "shift.removedStaff", "shift.planned", "shift.added", "shift.confirmed", "staff.slotsOpened"]) {
      expect(mailGroup(kind)).toBe("planning");
    }
  });

  const many = { ...base, shift_name: "", shift_day: "", start_time: "", end_time: "", next_day: false };
  const lines = [
    { name: "Opbouw", day: "2027-03-03", start: "08:00", end: "17:00", nextDay: false },
    { name: "Afbouw", day: "2027-03-05", start: "22:00", end: "04:00", nextDay: true },
  ];

  it("Je bent ingepland: every shift with its day, to the agenda", () => {
    const mail = planningMail("https://kordis.nl", { ...many, kind: "shift_planned", shifts: lines });
    expect(mail?.kind).toBe("shift.planned");
    expect(mail?.text).toContain("Opbouw, 08:00 tot 17:00");
    expect(mail?.text).toContain("Afbouw, 22:00 tot 04:00 de volgende dag");
    expect(mail?.text).toContain("https://kordis.nl/agenda");
  });

  it("Meer shifts: to his job; bevestigd: to the agenda", () => {
    const added = planningMail("https://kordis.nl", { ...many, kind: "shift_added", audience: "worker", booking_id: "b1", shifts: lines });
    expect(added?.kind).toBe("shift.added");
    expect(added?.text).toContain("https://kordis.nl/klussen/b1");
    expect(planningMail("https://kordis.nl", { ...many, kind: "planning_confirmed" })?.kind).toBe("shift.confirmed");
  });

  it("open shifts of an employee: his name and the way to Inhuur of the project", () => {
    const mail = planningMail("https://kordis.nl", { ...many, kind: "staff_slots_opened", person_name: "Eva de Vries" });
    expect(mail?.subject).toContain("Eva de Vries");
    expect(mail?.text).toContain(`https://kordis.nl/projecten/${base.project_id}/team`);
    expect(routes.projectTeam.path).toBe(`${planningPaths.projects}:id${planningPaths.team}`);
    expect(planningMail("https://kordis.nl", { ...many, kind: "staff_slots_opened", person_name: null })).toBeNull();
  });

  it("Herinner on new times: was and becomes per shift, never a price", () => {
    const mail = shiftChangedReminderMail("https://kordis.nl", "z@test.nl", "b1", "A Licht", "Zomerfestival", [
      { ...lines[0]!, start: "09:00", wasStart: "08:00", wasEnd: "17:00", wasNextDay: false },
    ]);
    expect(mail?.kind).toBe("shift.changedReminder");
    expect(mail?.text).toContain("Opbouw, 08:00 tot 17:00");
    expect(mail?.text).toContain("Opbouw, 09:00 tot 17:00");
    expect(mail?.text).not.toMatch(/€|euro|tarief/i);
    expect(shiftChangedReminderMail("https://kordis.nl", "z@test.nl", "b1", "A", "B", [])).toBeNull();
  });
});

describe("the mails about answers on shifts (P.10)", () => {
  const company: PlanningMailRow = { ...base, audience: "company", person_name: "Sam de Vries", booking_id: "00000000-0000-0000-0000-000000000003" };

  it("sends a proposal of the zzp'er to Inhuur, with his name", () => {
    const mail = planningMail("https://kordis.nl", { ...company, kind: "shift_proposal", shift_name: "", shift_day: "" });
    expect(mail?.kind).toBe("shift.proposal");
    expect(mail?.subject).toContain("Sam de Vries");
    expect(mail?.text).toContain("https://kordis.nl/projecten/00000000-0000-0000-0000-000000000002/team");
  });

  it("names one signed-off shift, and counts more", () => {
    const line = { name: "Opbouw", day: "2027-03-03", start: "09:00", end: "17:00", nextDay: false };
    const one = planningMail("https://kordis.nl", { ...company, kind: "shift_signed_off", shifts: [line] });
    expect(one?.kind).toBe("shift.signedOff");
    const many = planningMail("https://kordis.nl", { ...company, kind: "shift_signed_off", shifts: [line, { ...line, day: "2027-03-04" }] });
    expect(many?.kind).toBe("shift.signedOffMany");
    expect(many?.subject).toContain("2 shifts");
  });

  it("tells the zzp'er the company's answer on his proposal, and the planners nothing", () => {
    const worker = { ...base, audience: "worker" as const, booking_id: "00000000-0000-0000-0000-000000000003", shift_name: "", shift_day: "" };
    expect(planningMail("https://kordis.nl", { ...worker, kind: "shift_proposal_accepted" })?.text).toContain("/klussen/00000000-0000-0000-0000-000000000003");
    expect(planningMail("https://kordis.nl", { ...worker, kind: "shift_proposal_declined" })?.kind).toBe("shift.proposalDeclined");
    expect(planningMail("https://kordis.nl", { ...company, kind: "shift_proposal_accepted" })).toBeNull();
  });

  it("mails a shift that began without an answer, never without the shift", () => {
    expect(planningMail("https://kordis.nl", { ...company, kind: "shift_no_answer" })?.kind).toBe("shift.noAnswer");
    expect(planningMail("https://kordis.nl", { ...company, kind: "shift_times_declined", shift_name: "", shift_day: "" })).toBeNull();
  });
});

describe("the mails of a proposed replacement (R.2, 0109)", () => {
  const line = { name: "Opbouw", day: "2027-03-03", start: "09:00", end: "17:00", nextDay: false };
  const row: PlanningMailRow = {
    ...base, audience: "company", person_name: "Sam de Vries", booking_id: "00000000-0000-0000-0000-000000000003",
    shift_name: "", shift_day: "", shifts: [line],
  };

  it("tells the planners who signs off and sends them to Inplannen, without whom he proposes or a price", () => {
    const one = planningMail("https://kordis.nl", { ...row, kind: "replacement_proposed" });
    expect(one?.kind).toBe("replacement.proposed");
    expect(one?.subject).toContain("Sam de Vries");
    expect(one?.text).toContain("https://kordis.nl/projecten/00000000-0000-0000-0000-000000000002/team");
    expect(one?.text).not.toMatch(/@|€|euro|tarief/i);
    const many = planningMail("https://kordis.nl", { ...row, kind: "replacement_proposed", shifts: [line, { ...line, day: "2027-03-04" }] });
    expect(many?.kind).toBe("replacement.proposedMany");
    expect(many?.subject).toContain("2 shifts");
  });

  it("sends the zzp'er above him and whoever proposed to the job", () => {
    const chain = planningMail("https://kordis.nl", { ...row, audience: "worker", kind: "replacement_proposed" });
    expect(chain?.kind).toBe("replacement.proposedChain");
    expect(chain?.text).toContain("/klussen/00000000-0000-0000-0000-000000000003");
    const declined = planningMail("https://kordis.nl", { ...row, audience: "worker", kind: "replacement_declined" });
    expect(declined?.kind).toBe("replacement.declined");
    expect(declined?.subject).toContain(base.org_name);
    expect(declined?.text).toContain("/klussen/00000000-0000-0000-0000-000000000003");
  });
});
