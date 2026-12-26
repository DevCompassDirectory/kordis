// The data of a week of the board for the tests of J5 (P.15).
import type { Board, BoardPerson, BoardShift } from "~/modules/planboard/board";

export const person = (
  id: string,
  extra: Partial<BoardPerson> = {},
): BoardPerson => ({
  id,
  kind: "employee",
  roleId: "r1",
  state: "employee",
  personKey: "m:m1",
  name: "Eva de Vries",
  clash: null,
  ...extra,
});

export const shift = (
  id: string,
  day: string,
  people: BoardPerson[] = [],
  extra: Partial<BoardShift> = {},
): BoardShift => ({
  id,
  projectId: "p1",
  day,
  name: "Opbouw",
  startsAt: `${day}T07:00:00Z`,
  endsAt: `${day}T16:00:00Z`,
  needs: [{ roleId: "r1", count: 2, inquired: 0 }],
  people,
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
    { key: "m:m1", name: "Eva de Vries" },
    { key: "m:m2", name: "Bram Akkers" },
  ],
  ...extra,
});
