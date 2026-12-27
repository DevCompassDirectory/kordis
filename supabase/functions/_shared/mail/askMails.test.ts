import { describe, expect, it } from "vitest";
import { paths as routes } from "../../../../src/core/routing/paths.ts";
import {
  type AskMailRow,
  askApprovedMail,
  askAnswersMail,
  askMails,
  askNewMail,
  askPaths,
  askReminderMail,
  askSupplierReminderMail,
  mailAsks,
} from "./askMails.ts";
import type { ShiftLine } from "./planningMails.ts";
import { mailGroup } from "./send.ts";

const ORIGIN = "https://kordis.nl";
const PROJECT = "00000000-0000-4000-8000-000000000010";
const INQUIRY = "00000000-0000-4000-8000-000000000011";
const REQUEST = "00000000-0000-4000-8000-000000000012";
const line: ShiftLine = { name: "Opbouw", day: "2027-03-03", start: "08:00", end: "16:00", nextDay: false };
const dayLine: ShiftLine = { name: "Podiumbouwer", day: "2027-03-04", start: "", end: "", nextDay: false };

const row = (over: Partial<AskMailRow>): AskMailRow => ({
  notification_id: "00000000-0000-4000-8000-000000000001",
  mail_kind: "ask.notThisTime",
  to_email: "zzp@test.nl",
  org_name: "Bedrijf A",
  actor_name: "Petra de Vries",
  person_name: null,
  project_id: PROJECT,
  project_name: "Zomerfestival",
  inquiry_id: INQUIRY,
  crew_request_id: null,
  first_day: null,
  last_day: null,
  feedback_by: "2027-02-20",
  day: null,
  preferred: null,
  shifts: [line],
  ...over,
});

const noPrice = /€|euro|tarief|toeslag|prijs|\d+,\d{2}/i;

describe("the mails of the inquiry of a project", () => {
  it("keeps its paths equal to the register", () => {
    expect(routes.linkInquiry.path).toBe(`${askPaths.link}:token`);
    expect(routes.myInquiry.path).toBe(`${askPaths.mine}:id`);
    expect(routes.job.path).toBe(`${askPaths.job}:id`);
    expect(routes.crewRequest.path).toBe(`${askPaths.request}:id`);
    expect(routes.projectAsk.path).toBe(`${askPaths.project}:id${askPaths.ask}`);
    expect(routes.projectTeam.path).toBe(`${askPaths.project}:id${askPaths.team}`);
  });

  it("asks the zzp'er per shift, with the link and a line per shift; a day line has no times", () => {
    const mail = askNewMail(ORIGIN, "zzp@test.nl", "tok", {
      name: "Petra de Vries", orgName: "Bedrijf A", projectName: "Zomerfestival", from: "2027-03-03", to: "2027-03-04",
      date: "2027-02-20", shifts: [line, dayLine],
    });
    expect(mail.subject).toBe("Bedrijf A vraagt wat je kan op Zomerfestival");
    expect(mail.text).toContain("Petra de Vries van Bedrijf A vraagt je voor shifts op Zomerfestival");
    expect(mail.text).toContain(`${ORIGIN}/uitvraag/tok`);
    expect(mail.text).toContain("08:00");
    expect(mail.text).toContain("Podiumbouwer");
    expect(mailGroup(mail.kind)).toBeNull();
  });

  it("goes after an approval to the job, in the group Klus", () => {
    const mail = askApprovedMail(ORIGIN, "zzp@test.nl", "b1", "Bedrijf A", "Zomerfestival", [line]);
    expect(mail.subject).toBe("Je klus op Zomerfestival staat klaar");
    expect(mail.text).toContain(`${ORIGIN}/klussen/b1`);
    expect(mail.group).toBe("booking");
  });

  it("mails each row in its own words and to its own place", () => {
    const rows = [
      row({ notification_id: "a", mail_kind: "ask.notThisTime" }),
      row({ notification_id: "b", mail_kind: "ask.closed", shifts: [] }),
      row({ notification_id: "c", mail_kind: "ask.lapsed" }),
      row({ notification_id: "d", mail_kind: "ask.supplierNew", to_email: "lev@test.nl", crew_request_id: REQUEST,
            first_day: "2027-03-03", last_day: "2027-03-04", preferred: true, shifts: [] }),
      row({ notification_id: "e", mail_kind: "ask.nameReturned", to_email: "lev@test.nl", crew_request_id: REQUEST }),
      row({ notification_id: "f", mail_kind: "ask.supplierClosed", to_email: "lev@test.nl", crew_request_id: REQUEST, shifts: [] }),
    ];
    const mails = askMails(ORIGIN, rows).map((m) => m.mail);
    expect(mails.map((m) => m.kind)).toEqual(["ask.notThisTime", "ask.closed", "ask.lapsed", "ask.supplierNew", "ask.nameReturned", "ask.supplierClosed"]);
    expect(mails[0]!.text).toContain("Voor de shifts hieronder gaat het dit keer niet door.");
    expect(mails[2]!.text).toContain(`${ORIGIN}/mijn-uitvragen/${INQUIRY}`);
    expect(mails[3]!.text).toContain("Bij een deel van de plekken staat een naam als voorkeur.");
    expect(mails[3]!.text).toContain(`${ORIGIN}/aanvragen/${REQUEST}`);
    expect(mails[4]!.text).toContain("Op Opbouw op 3 maart is de plek in de aanvraag weer open.");
    for (const kind of ["ask.supplierNew", "ask.nameReturned", "ask.supplierClosed"]) {
      expect(mails.find((m) => m.kind === kind)!.group ?? mailGroup(kind)).toBe("crew");
    }
    for (const kind of ["ask.notThisTime", "ask.closed", "ask.lapsed"]) expect(mailGroup(kind)).toBe("inquiry");
  });

  it("puts more changed shifts of one inquiry in one mail, and more lapsing answers of one project in one", () => {
    const out = askMails(ORIGIN, [
      row({ notification_id: "a", mail_kind: "ask.shiftChanged" }),
      row({ notification_id: "b", mail_kind: "ask.shiftChanged", shifts: [{ ...line, name: "Show", day: "2027-03-04" }] }),
      row({ notification_id: "c", mail_kind: "ask.lapsing", to_email: "p@a.nl", person_name: "Jan", day: "2027-02-22", shifts: [] }),
      row({ notification_id: "d", mail_kind: "ask.lapsing", to_email: "p@a.nl", person_name: "Kees", day: "2027-02-22", shifts: [] }),
      row({ notification_id: "e", mail_kind: "ask.lapsing", to_email: "q@a.nl", person_name: "Jan", day: "2027-02-22", shifts: [] }),
    ]);
    expect(out.map((o) => [o.mail.kind, o.ids])).toEqual([
      ["ask.shiftChanged", ["a", "b"]], ["ask.lapsingMany", ["c", "d"]], ["ask.lapsing", ["e"]],
    ]);
    expect(out[0]!.mail.text).toContain("De tijden van Opbouw op 3 maart, Show op 4 maart zijn veranderd");
    expect(out[1]!.mail.text).toContain("2 mensen houden shifts voor je vast");
    expect(out[2]!.mail.text).toContain("Jan houdt shifts voor je vast tot en met 22 februari 2027.");
    expect(out[2]!.mail.text).toContain(`${ORIGIN}/projecten/${PROJECT}/team`);
  });

  it("marks the notifications of a mail that went, and not of one that failed", async () => {
    const marked: string[] = [];
    const sent = await mailAsks([row({ notification_id: "a" }), row({ notification_id: "b", to_email: "fail@test.nl" })], {
      send: async (m) => ({ sent: m.to !== "fail@test.nl" }),
      markMailed: async (id) => void marked.push(id),
    }, ORIGIN);
    expect(sent).toBe(1);
    expect(marked).toEqual(["a"]);
  });

  it("reminds, and tells the company about answers, never with a price or an outcome", () => {
    const mails = [
      askReminderMail(ORIGIN, "zzp@test.nl", INQUIRY, "Bedrijf A", "Zomerfestival", "2027-02-20"),
      askSupplierReminderMail(ORIGIN, "lev@test.nl", REQUEST, "Bedrijf A", "Zomerfestival"),
      askAnswersMail(ORIGIN, "p@a.nl", PROJECT, "Zomerfestival"),
      ...askMails(ORIGIN, ["ask.notThisTime", "ask.closed", "ask.lapsed", "ask.shiftChanged", "ask.lapsing"].map((k, i) =>
        row({ notification_id: String(i), mail_kind: k, person_name: "Jan", day: "2027-02-22" }))).map((m) => m.mail),
    ];
    expect(mails[2]!.text).toContain(`${ORIGIN}/projecten/${PROJECT}/uitvragen`);
    for (const mail of mails) expect(`${mail.subject} ${mail.text} ${mail.html}`).not.toMatch(noPrice);
  });
});
