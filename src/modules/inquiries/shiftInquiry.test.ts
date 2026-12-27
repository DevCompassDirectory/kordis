// The inquiry per shift without a screen (P.11, D4 10, E14 11, E15 10): the lines per project and per day, the
// count per project, Kan ik alles and Kan ik niets, one agreement per project on every line of it, and the places
// picked in Inhuur joined into lines. That the database takes one agreement per project is N562 and on.
import { describe, expect, it } from "vitest";
import {
  answerAll,
  assignable,
  assignIsPartly,
  type AskLine,
  checkShiftDraft,
  contextProjects,
  checkShiftReplies,
  goodLine,
  groupLines,
  joinLines,
  linesFromSlots,
  type MyInquiry,
  type MyItem,
  projectCount,
  projectReplyFrom,
  projectRepliesFrom,
  reachedShiftPeople,
  replyFrom,
  sameTimeYes,
  type ShiftContext,
  shiftAnswers,
  shiftFormFromDraft,
  shiftTitle,
} from "~/modules/inquiries/inquiries";

const now = new Date("2099-03-01T10:00:00Z");

const need = (roleId: string, open: number) => ({ roleId, roleName: roleId === "r1" ? "Rigger" : "Runner", needed: open + 1, filled: 1, open, inquired: 0 });

const context: ShiftContext = {
  orgId: "o1",
  feedbackDays: 5,
  canHire: true,
  project: {
    id: "p1",
    name: "Festival Noord",
    startsOn: "2099-06-11",
    endsOn: "2099-06-13",
    roles: [{ id: "r1", name: "Rigger" }, { id: "r2", name: "Runner" }],
    days: [
      { day: "2099-06-11", shifts: [
        { id: "s2", name: "avond", startsAt: "2099-06-11T16:00:00Z", endsAt: "2099-06-12T00:30:00Z", needs: [need("r1", 2)] },
        { id: "s1", name: "opbouw", startsAt: "2099-06-11T06:00:00Z", endsAt: "2099-06-11T15:00:00Z", needs: [need("r1", 3), need("r2", 1)] },
      ] },
      { day: "2099-06-12", shifts: [] },
      { day: "2099-06-13", shifts: [] },
    ],
  },
  others: [{
    id: "p2",
    name: "Kade",
    startsOn: "2099-07-01",
    endsOn: "2099-07-01",
    roles: [{ id: "r3", name: "Rigger" }],
    days: [{ day: "2099-07-01", shifts: [{ id: "s9", name: "dag", startsAt: "2099-07-01T08:00:00Z", endsAt: "2099-07-01T16:00:00Z", needs: [need("r3", 1)] }] }],
  }],
  people: [
    { connectionId: "c1", profileId: "z1", name: "Sven", orgName: null, hasAgreement: true, groups: [], projects: [] },
    { connectionId: "c2", profileId: "z2", name: "Anna", orgName: null, hasAgreement: null, groups: [], projects: ["p1"] },
  ],
  groups: [],
};

const line = (extra: Partial<AskLine>): AskLine => ({ key: "k", projectId: "p1", roleId: "r1", shiftId: "s1", day: "2099-06-11", count: 1, ...extra });

describe("E14 als paneel: de regels", () => {
  it("de gekozen plekken worden regels, dezelfde shift en rol een regel met het aantal, nooit meer dan open", () => {
    const lines = linesFromSlots(context, [
      { shiftId: "s1", roleId: "r1" }, { shiftId: "s1", roleId: "r1" }, { shiftId: "s2", roleId: "r1" },
      { shiftId: "s9", roleId: "r3" }, { shiftId: "s1", roleId: "r2" }, { shiftId: "s1", roleId: "r2" }, { shiftId: "gone", roleId: "r1" },
    ]);
    expect(lines.map((l) => [l.projectId, l.shiftId, l.roleId, l.day, l.count])).toEqual([
      ["p1", "s1", "r1", "2099-06-11", 2],
      ["p1", "s1", "r2", "2099-06-11", 1],
      ["p1", "s2", "r1", "2099-06-11", 1],
      ["p2", "s9", "r3", "2099-07-01", 1],
    ]);
    const more = joinLines(context, lines, [{ projectId: "p1", roleId: "r1", shiftId: "s1", day: "2099-06-11", count: 5 }, { projectId: "p1", roleId: "r2", shiftId: null, day: "2099-06-12", count: 2 }]);
    expect(more.find((l) => l.shiftId === "s1" && l.roleId === "r1")?.count).toBe(3);
    expect(more.filter((l) => l.projectId === "p1").map((l) => l.day)).toEqual(["2099-06-11", "2099-06-11", "2099-06-11", "2099-06-12"]);
  });

  it("een regel klopt alleen met een open plek, een rol van de shift en een dag van het project", () => {
    expect(goodLine(context, line({}))).toBe(true);
    expect(goodLine(context, line({ count: 4 }))).toBe(false);
    expect(goodLine(context, line({ count: 0 }))).toBe(false);
    expect(goodLine(context, line({ shiftId: "s2", roleId: "r2" }))).toBe(false);
    expect(goodLine(context, line({ projectId: "p2" }))).toBe(false);
    expect(goodLine(context, line({ shiftId: null, day: "2099-06-13", count: 4 }))).toBe(true);
    expect(goodLine(context, line({ shiftId: null, day: "2099-06-14" }))).toBe(false);
    expect(goodLine(context, line({ shiftId: null, roleId: "r3" }))).toBe(false);
  });

  it("zonder titel, regel of persoon gaat niets weg; wie al een klus heeft op het project, krijgt die regels niet", () => {
    const form = { title: "", message: "", feedbackBy: "2099-03-06", lines: [line({ count: 9 })], connections: ["c2"] };
    // The title may stay empty: it is then named after the projects (27-12).
    expect(checkShiftDraft(form, context, now)).toEqual(["items", "who"]);
    const good = { ...form, title: "Zomer", lines: [line({}), line({ key: "k2", projectId: "p2", shiftId: "s9", roleId: "r3", day: "2099-07-01" })] };
    expect(checkShiftDraft(good, context, now)).toEqual([]);
    expect(reachedShiftPeople(good, context).map((p) => p.name)).toEqual(["Anna"]);
    expect(reachedShiftPeople({ ...good, lines: [line({})], connections: ["c1", "c2"] }, context).map((p) => p.name)).toEqual(["Sven"]);
    expect(checkShiftDraft({ ...good, feedbackBy: "2099-02-28" }, context, now)).toEqual(["deadline"]);
  });

  it("zonder titel heet de uitvraag naar de projecten van zijn regels, op volgorde van hun begin", () => {
    const lines = [line({ key: "k2", projectId: "p2", shiftId: "s9", roleId: "r3", day: "2099-07-01" }), line({})];
    const names = contextProjects(context).sort((a, b) => a.startsOn.localeCompare(b.startsOn)).map((p) => p.name).join(", ");
    expect(shiftTitle({ title: "", lines }, context)).toBe(names);
    expect(shiftTitle({ title: "  Zomer ", lines }, context)).toBe("Zomer");
    expect(shiftTitle({ title: "", lines: [] }, context)).toBe(context.project.name);
  });

  it("een concept opent weer met zijn shift- en dagregels", () => {
    const form = shiftFormFromDraft({
      id: "i1", title: "Zomer", message: null, feedbackBy: "2099-03-06", perShift: true, connections: ["c1"],
      items: [
        { roleId: "r1", projectId: "p1", startsOn: "2099-06-11", endsOn: "2099-06-11", places: 2, shiftId: "s1", slotCount: 2, day: "2099-06-11" },
        { roleId: "r2", projectId: "p1", startsOn: "2099-06-12", endsOn: "2099-06-12", places: 3, shiftId: null, slotCount: 3, day: "2099-06-12" },
      ],
    });
    expect(form.lines.map((l) => [l.shiftId, l.day, l.count])).toEqual([["s1", "2099-06-11", 2], [null, "2099-06-12", 3]]);
  });
});

const myItem = (extra: Partial<MyItem>): MyItem => ({
  id: "it1", projectId: "p1", projectName: "Festival Noord", roleId: "r1", roleName: "Rigger", startsOn: "2099-06-11", endsOn: "2099-06-11",
  countryCode: "NL", place: null, projectStartsOn: "2099-06-11", shiftId: "s1", shiftName: "opbouw",
  startsAt: "2099-06-11T06:00:00Z", endsAt: "2099-06-11T15:00:00Z",
  agreements: [{ id: "a1", name: "Rigging", from: "2099-01-01" }, { id: "a2", name: "Licht", from: "2099-01-01" }], response: null, ...extra,
});

const inquiry = (items: MyItem[], extra: Partial<MyInquiry> = {}): MyInquiry => ({
  id: "i1", title: "Zomer", message: null, state: "sent", sentAt: "2099-02-28T10:00:00Z", closedAt: null, feedbackBy: "2099-03-05",
  orgName: "Podium Noord", senderName: "Pascal", holdDays: 7, holdUntil: null, perShift: true, items, ...extra,
});

const lines = [
  myItem({ id: "n", shiftId: "s2", shiftName: "avond", startsAt: "2099-06-11T16:00:00Z", endsAt: "2099-06-12T00:30:00Z" }),
  myItem({ id: "d", shiftId: null, shiftName: null, startsAt: null, endsAt: null, startsOn: "2099-06-12", endsOn: "2099-06-12" }),
  myItem({ id: "m" }),
  myItem({ id: "k", projectId: "p2", projectName: "Kade", startsOn: "2099-05-01", endsOn: "2099-05-01", startsAt: "2099-05-01T08:00:00Z", endsAt: "2099-05-01T16:00:00Z", shiftId: "s9", agreements: [] }),
];

describe("D4 en F8 per shift", () => {
  it("de regels per project en dan per dag; een nachtshift bij de dag waarop hij begint", () => {
    const groups = groupLines(lines);
    expect(groups.map((g) => g.projectName)).toEqual(["Kade", "Festival Noord"]);
    expect(groups[1]!.days.map((d) => [d.day, d.items.map((it) => it.id)])).toEqual([["2099-06-11", ["m", "n"]], ["2099-06-12", ["d"]]]);
  });

  it("per project in woorden hoeveel regels en hoeveel beantwoord, dagen alleen zonder shift", () => {
    const replies = lines.map(replyFrom).map((r) => (r.itemId === "m" ? { ...r, answer: "yes" as const } : r));
    expect(projectCount(lines.filter((it) => it.projectId === "p1"), replies)).toEqual({ kind: "shifts", count: 3, answered: 1 });
    expect(projectCount([lines[1]!], replies)).toEqual({ kind: "days", count: 1, answered: 0 });
  });

  it("Kan ik alles en Kan ik niets per project, niet op een regel waarop hij al is toegewezen", () => {
    const assigned = myItem({ id: "a", response: { id: "ra", itemId: "a", recipientId: "rc", answer: "yes", days: null, note: null, respondedAt: "", changedAt: null, validUntil: null, outcome: "assigned", decidedAt: null, agreementId: "a1", agreementName: null, proposedTerms: null, termsNote: null, bookingId: "b1", bookingState: "accepted" } });
    const all = inquiry([...lines, assigned]);
    const replies = all.items.map(replyFrom);
    const yes = answerAll(all, replies, "p1", "yes");
    expect(yes.map((r) => [r.itemId, r.answer])).toEqual([["n", "yes"], ["d", "yes"], ["m", "yes"], ["k", null], ["a", "yes"]]);
    expect(answerAll(all, yes, "p1", "no").filter((r) => r.itemId !== "k").map((r) => r.answer)).toEqual(["no", "no", "no", "yes"]);
  });

  it("de afspraak een keer per project: kiezen bij meer, en op elke ja van dat project dezelfde", () => {
    const all = inquiry(lines);
    const replies = answerAll(all, all.items.map(replyFrom), "p1", "yes").map((r) => (r.itemId === "n" ? { ...r, answer: "no" as const } : r));
    const projects = projectRepliesFrom(all);
    expect(projects.map((p) => [p.projectId, p.agreementId])).toEqual([["p1", null], ["p2", null]]);
    expect([...checkShiftReplies(all, replies, projects)]).toEqual([["p1", "agreement"]]);
    const chosen = projects.map((p) => (p.projectId === "p1" ? { ...p, agreementId: "a2", note: " Kan ook later " } : p));
    expect(checkShiftReplies(all, replies, chosen).size).toBe(0);
    expect(checkShiftReplies(all, replies, chosen.map((p) => ({ ...p, agreementId: "zz" }))).get("p1")).toBe("agreement");
    expect(shiftAnswers(all, replies, chosen)).toEqual([
      { itemId: "n", answer: "no", note: "Kan ook later" },
      { itemId: "d", answer: "yes", note: "Kan ook later", agreementId: "a2" },
      { itemId: "m", answer: "yes", note: "Kan ook later", agreementId: "a2" },
    ]);
  });

  it("een afspraak die niet op elke regel van het project geldt, staat niet in de keuze; wat hij stuurde, komt terug", () => {
    const sent = { id: "r", itemId: "m", recipientId: "rc", answer: "yes" as const, days: null, note: "Graag", respondedAt: "", changedAt: null, validUntil: null, outcome: null, decidedAt: null, agreementId: "a1", agreementName: "Rigging", proposedTerms: null, termsNote: null, bookingId: null, bookingState: null };
    const all = inquiry([myItem({ id: "m", response: sent }), myItem({ id: "x", agreements: [{ id: "a1", name: "Rigging", from: "" }] })]);
    expect(projectReplyFrom(all, "p1")).toEqual({ projectId: "p1", agreementId: "a1", terms: null, termsNote: "", note: "Graag" });
    expect(projectReplyFrom(inquiry([myItem({ id: "x", agreements: [{ id: "a1", name: "Rigging", from: "" }] }), myItem({ id: "y" })]), "p1").agreementId).toBe("a1");
  });

  it("twee ja's tegelijk krijgen de melding, ook een dag tegen een shift; achter elkaar niet", () => {
    const all = inquiry(lines);
    const replies = all.items.map((it) => ({ ...replyFrom(it), answer: "yes" as const }));
    expect([...sameTimeYes(all, replies)].sort()).toEqual(["d", "n"]);
    expect(sameTimeYes(all, replies.filter((r) => r.itemId !== "n")).size).toBe(0);
  });
});

describe("E15 als paneel: toewijzen per persoon en project", () => {
  const person = {
    answers: [
      { id: "a1", itemId: "l1", answer: "yes" as const, note: null, respondedAt: "", changedAt: null, validUntil: null, outcome: null, decidedAt: null, alsoProject: null },
      { id: "a2", itemId: "l2", answer: "yes" as const, note: null, respondedAt: "", changedAt: null, validUntil: null, outcome: null, decidedAt: null, alsoProject: "Kade" },
      { id: "a3", itemId: "l3", answer: "no" as const, note: null, respondedAt: "", changedAt: null, validUntil: null, outcome: null, decidedAt: null, alsoProject: null },
      { id: "a4", itemId: "l4", answer: "yes" as const, note: null, respondedAt: "", changedAt: null, validUntil: null, outcome: "assigned" as const, decidedAt: null, alsoProject: null },
    ],
  };

  it("toewijzen kan op een ja zonder uitkomst op een regel die niet vol is; een deel laat de rest open", () => {
    expect(assignable(person, [{ id: "l1", open: 1 }, { id: "l2", open: 0 }, { id: "l3", open: 2 }, { id: "l4", open: 1 }]).map((a) => a.id)).toEqual(["a1"]);
    expect(assignIsPartly(person, ["a1"])).toBe(true);
    expect(assignIsPartly(person, ["a1", "a2"])).toBe(false);
  });
});
