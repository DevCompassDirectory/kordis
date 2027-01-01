// The data of a week of the board for the tests of J5 (O.58).
import type { Board, BoardPerson, BoardShift } from "~/modules/planboard/board";

export const person = (
  id: string,
  extra: Partial<BoardPerson> = {},
): BoardPerson => ({
  id,
  kind: "employee",
  roleId: "r1",
  state: "employee",
  confirmedAt: null,
  // Empty: shift() gives the place the times of its shift, unless a test sets its own.
  startsAt: "",
  endsAt: "",
  personKey: "m:m1",
  name: "Eva de Vries",
  supplierId: null,
  supplierName: null,
  supplierSelf: null,
  clash: null,
  ...extra,
});

export const shift = (
  id: string,
  day: string,
  people: BoardPerson[] = [],
  extra: Partial<BoardShift> = {},
): BoardShift => {
  const s: BoardShift = {
    id,
    projectId: "p1",
    day,
    name: "Opbouw",
    startsAt: `${day}T07:00:00Z`,
    endsAt: `${day}T16:00:00Z`,
    needs: [{ roleId: "r1", count: 2, asked: 0, yes: 0 }],
    people,
    ...extra,
  };
  return {
    ...s,
    people: s.people.map((p) => ({ ...p, startsAt: p.startsAt || s.startsAt, endsAt: p.endsAt || s.endsAt })),
  };
};

/** Crew of a supplier: Ilse Verhoef brings her people. */
export const crew = (id: string, name: string, extra: Partial<BoardPerson> = {}): BoardPerson =>
  person(id, {
    kind: "crew",
    state: "crew",
    personKey: `c:o9:${name}`,
    name,
    supplierId: "o9",
    supplierName: "Ilse Verhoef",
    supplierSelf: false,
    ...extra,
  });

export const board = (extra: Partial<Board> = {}): Board => ({
  from: "2027-01-11",
  to: "2027-01-17",
  projects: [
    {
      id: "p1",
      name: "Andre Rieu",
      city: "Maastricht",
      startsOn: "2027-01-11",
      endsOn: "2027-01-18",
      hasShifts: true,
      roles: [{ id: "r1", name: "Stagehand" }],
    },
    {
      id: "p2",
      name: "Festival Noord",
      city: null,
      startsOn: "2027-01-12",
      endsOn: "2027-01-14",
      hasShifts: true,
      roles: [{ id: "r2", name: "Stagehand" }],
    },
  ],
  shifts: [],
  members: [
    { key: "m:m1", name: "Eva de Vries", role: "project_lead", busy: [] },
    { key: "m:m2", name: "Bram Akkers", role: "employee", busy: ["2027-01-13"] },
  ],
  ...extra,
});
