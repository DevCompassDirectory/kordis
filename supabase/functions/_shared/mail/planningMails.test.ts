import { describe, expect, it } from "vitest";
import { paths as routes } from "../../../../src/core/routing/paths.ts";
import { type PlanningMailRow, planningMail, planningPaths, shiftRow } from "./planningMails.ts";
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
    for (const kind of ["shift.changed", "shift.changedStaff", "shift.removed", "shift.removedStaff"]) {
      expect(mailGroup(kind)).toBe("planning");
    }
  });
});
