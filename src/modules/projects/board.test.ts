import { describe, expect, it } from "vitest";
import type { CanEntry } from "~/modules/asks";
import { boardPeople, boardPlaces, boardTally, canFirm, freePeople, isFirm, pendingShown, pickable, whyNot } from "~/modules/projects/board";
import type { TeamPerson } from "~/modules/projects/team";
import type { Planning } from "~/modules/projects/planning";

const person = (id: string, name: string, extra: Record<string, unknown> = {}) => ({
  id,
  kind: "booking",
  roleId: "r1",
  state: "accepted",
  name,
  bookingId: `b-${id}`,
  memberId: null,
  startsAt: null,
  endsAt: null,
  confirmedAt: null,
  missing: null,
  clash: null,
  ...extra,
});

const plan = {
  projectId: "p",
  startsOn: "2027-01-15",
  endsOn: "2027-01-16",
  confirmedAt: null,
  open: true,
  changedSinceConfirm: false,
  shifts: [
    {
      id: "za",
      day: "2027-01-16",
      name: "Opbouw",
      startsAt: "2027-01-16T07:00:00Z",
      endsAt: "2027-01-16T16:00:00Z",
      needs: [{ roleId: "r1", count: 2 }],
      people: [person("a2", "Anna Bakker", { confirmedAt: "2027-01-01T10:00:00Z" })],
    },
    {
      id: "vr",
      day: "2027-01-15",
      name: "Opbouw",
      startsAt: "2027-01-15T06:30:00Z",
      endsAt: "2027-01-15T16:00:00Z",
      needs: [{ roleId: "r1", count: 3 }],
      people: [
        person("a1", "Anna Bakker", { state: "provisional" }),
        person("e1", "Mark Jansen", { kind: "employee", bookingId: null, memberId: "m1", state: "employee" }),
        person("s1", "Tom Smit", { state: "signed_off" }),
      ],
    },
  ],
} as unknown as Planning;

const yes = (id: string, name: string, shiftId: string, connectionId: string, validUntil = "2027-01-10"): CanEntry => ({
  kind: "yes",
  responseId: id,
  recipientId: `rc-${connectionId}`,
  inquiryId: "i",
  connectionId,
  shiftId,
  roleId: "r1",
  name,
  businessName: null,
  answeredAt: "2027-01-01T00:00:00Z",
  validUntil,
  startsAt: null,
  endsAt: null,
  lapsed: false,
  lapsedOn: null,
  terms: null,
});

describe("boardPlaces and boardTally", () => {
  it("orders by start, counts a signed-off place as open, and firm against provisional", () => {
    const places = boardPlaces(plan);
    expect(places.map((p) => p.shift.id)).toEqual(["vr", "za"]);
    expect(places[0]!.people.map((p) => p.id)).toEqual(["a1", "e1"]);
    expect(places[0]!.open).toBe(1);
    expect(boardTally(places)).toEqual({ total: 5, filled: 3, firm: 1, tentative: 2, open: 2 });
  });

  it("counts a place over the need once", () => {
    const over = { ...plan, shifts: [{ ...plan.shifts[0]!, needs: [{ roleId: "r1", count: 0 }] }] } as Planning;
    const places = boardPlaces(over);
    expect(places[0]!.over).toBe(1);
    expect(boardTally(places)).toMatchObject({ total: 0, filled: 0, open: 0 });
  });
});

describe("boardPeople, pickable and whyNot", () => {
  const entries = [
    yes("y1", "Anna Bakker", "za", "c1", "2027-01-12"),
    yes("y2", "Anna Bakker", "vr", "c1", "2027-01-09"),
    yes("y3", "Fleur de Jong", "za", "c2"),
    { ...yes("y4", "Bram Peters", "za", "c3"), lapsed: true } as CanEntry,
  ];
  const people = boardPeople(entries, plan);

  it("groups the answers per person, skips a lapsed yes and finds his places", () => {
    expect(people.map((p) => p.name)).toEqual(["Anna Bakker", "Fleur de Jong"]);
    expect(people[0]!.places.map((p) => p.shiftId).sort()).toEqual(["vr", "za"]);
    expect(freePeople(people).map((p) => p.name)).toEqual(["Fleur de Jong"]);
  });

  it("offers on an open place only who said yes and does not stand on that shift", () => {
    expect(pickable(people, "za", "r1").map((p) => p.person.name)).toEqual(["Fleur de Jong"]);
    expect(pickable(people, "za", "r2")).toEqual([]);
  });

  it("says why someone may not come", () => {
    const fleur = people[1]!;
    const anna = people[0]!;
    expect(whyNot(fleur, "vr", "r1")).toBe("no");
    expect(whyNot(fleur, "za", "r1")).toBe("ok");
    expect(whyNot(anna, "za", "r1")).toBe("twice");
    expect(whyNot(anna, "za", "r1", "za")).toBe("ok");
  });
});

describe("canFirm", () => {
  const as = (extra: Record<string, unknown>) => person("x", "Sven Rigging", extra) as unknown as TeamPerson;
  it("only for someone on the place who answered, and not vast yet", () => {
    expect(canFirm(as({ state: "provisional" }))).toBe(true);
    expect(canFirm(as({ kind: "employee", state: "employee" }))).toBe(true);
    expect(canFirm(as({ state: "invited" }))).toBe(false);
    expect(canFirm(as({ kind: "crew", state: "requested" }))).toBe(false);
    expect(canFirm(as({ confirmedAt: "2027-01-10T10:00:00Z" }))).toBe(false);
    expect(canFirm(as({ state: "signed_off" }))).toBe(false);
  });
});

describe("isFirm", () => {
  const as = (extra: Record<string, unknown>) => person("x", "Sven Rigging", extra) as unknown as TeamPerson;
  it("is vast only when the planner made it firm; an accepted job is not vast yet", () => {
    expect(isFirm(as({ state: "provisional" }))).toBe(false);
    expect(isFirm(as({ kind: "employee", state: "employee" }))).toBe(false);
    expect(isFirm(as({ state: "accepted" }))).toBe(false);
    expect(isFirm(as({ state: "accepted", confirmedAt: "2027-01-10T10:00:00Z" }))).toBe(true);
    expect(isFirm(as({ kind: "employee", state: "employee", confirmedAt: "2027-01-10T10:00:00Z" }))).toBe(true);
  });
});

describe("pendingShown", () => {
  it("goes as soon as the planning shows him on the place, also while the save is still busy: never twice", () => {
    expect(pendingShown({ before: 2 }, 2, 100)).toBe(true);
    expect(pendingShown({ before: 2 }, 3, 100)).toBe(false);
  });
  it("stays until the planning it was saved into is drawn, then goes also when he is not on the place", () => {
    expect(pendingShown({ before: 2, savedAt: 200 }, 2, 100)).toBe(true);
    expect(pendingShown({ before: 2, savedAt: 200 }, 2, 200)).toBe(false);
  });
});
