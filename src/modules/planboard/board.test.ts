// J5 Het Planbord (P.15): the sums of the board, without a screen.
import { describe, expect, it } from "vitest";
import {
  allFilled,
  boardCount,
  boardEmpty,
  clashLines,
  filterShifts,
  noFilter,
  openLines,
  personGroups,
  projectRows,
  roleChoices,
  teamHref,
  weekFromAddress,
} from "~/modules/planboard/board";
import { board, person, shift } from "~/modules/planboard/fixtures.test-data";

describe("J5 the week in the address", () => {
  it("takes the Monday of the day, and this week for anything else", () => {
    expect(weekFromAddress("2027-01-11", "2026-12-26")).toBe("2027-01-11");
    expect(weekFromAddress("2027-01-14", "2026-12-26")).toBe("2027-01-11");
    expect(weekFromAddress("2027-02-31", "2026-12-26")).toBe("2026-12-21");
    expect(weekFromAddress("morgen", "2026-12-26")).toBe("2026-12-21");
    expect(weekFromAddress(null, "2026-12-26")).toBe("2026-12-21");
  });

  it("Naar Inhuur carries the shift in the address", () => {
    expect(teamHref("p1", "s1")).toBe("/projecten/p1/team?shift=s1");
  });
});

describe("J5 the count", () => {
  it("counts as Inhuur: filled, asked and open, signed off is open, more than needed counts once", () => {
    const b = board({
      shifts: [
        shift("s1", "2027-01-11", [
          person("a1"),
          person("a2", {
            kind: "booking",
            state: "invited",
            personKey: "b:z1",
            name: "Sven",
          }),
        ]),
        shift("s2", "2027-01-12", [person("a3", { state: "signed_off" })]),
        shift("s3", "2027-01-13", [
          person("a4"),
          person("a5", { personKey: "m:m2", name: "Bram" }),
          person("a6", {
            kind: "booking",
            state: "accepted",
            personKey: "b:z1",
            name: "Sven",
          }),
        ]),
      ],
    });
    const c = boardCount(b);
    expect(c.projects).toBe(2);
    expect(c.slots).toBe(6);
    expect(c.count).toEqual({ filled: 3, asked: 1, open: 2, over: 1 });
    expect(c.clashes).toBe(0);
    expect(allFilled(c)).toBe(false);
  });

  it("all filled and nobody twice", () => {
    const c = boardCount(
      board({
        shifts: [
          shift("s1", "2027-01-11", [
            person("a1"),
            person("a2", { personKey: "m:m2" }),
          ]),
        ],
      }),
    );
    expect(allFilled(c)).toBe(true);
  });

  it("a project without days does not count in the places, and an empty week is empty", () => {
    expect(boardEmpty(board())).toBe(true);
    const noDays = board({
      projects: [{ ...board().projects[0]!, hasShifts: false }],
    });
    expect(boardEmpty(noDays)).toBe(false);
    expect(boardCount(noDays).slots).toBe(0);
  });
});

describe("J5 clashes and Wat open is", () => {
  const own = board({
    shifts: [
      shift("s1", "2027-01-12", [
        person("a1", {
          clash: {
            kind: "own_project",
            projectId: "p2",
            projectName: "Festival Noord",
          },
        }),
        person("a2", { personKey: "m:m2", name: "Bram" }),
      ]),
      shift(
        "s2",
        "2027-01-12",
        [
          person("a3", {
            roleId: "r2",
            clash: {
              kind: "own_project",
              projectId: "p1",
              projectName: "Andre Rieu",
            },
          }),
        ],
        { projectId: "p2", needs: [{ roleId: "r2", count: 1, inquired: 0 }] },
      ),
      shift("s3", "2027-01-13", [
        person("a4", {
          kind: "booking",
          state: "accepted",
          personKey: "b:z1",
          name: "Sven",
          clash: { kind: "busy" },
        }),
        // Crew of a supplier never has a clash, whatever comes from the database.
        person("a5", {
          kind: "crew",
          state: "crew",
          personKey: "c:Kim",
          name: "Kim",
          clash: { kind: "busy" },
        }),
      ]),
    ],
  });

  it("two own places of one person are one clash with both places; outside the company one place", () => {
    const lines = clashLines(own);
    expect(lines).toHaveLength(2);
    expect(lines[0]!.shift.id).toBe("s1");
    expect(lines[0]!.other?.shift.id).toBe("s2");
    expect(lines[1]!.person.id).toBe("a4");
    expect(lines[1]!.other).toBeNull();
    expect(boardCount(own).clashes).toBe(2);
  });

  it("lists open places, clashes and overbookings on date", () => {
    const lines = openLines(own);
    expect(lines.map((l) => `${l.kind}:${l.shift.id}`)).toEqual([
      "clash:s1",
      "clash:s3",
    ]);
    const over = openLines(
      board({
        shifts: [
          shift("s1", "2027-01-11", [
            person("a1"),
            person("a2", { personKey: "m:m2" }),
            person("a3", { personKey: "m:m3" }),
          ]),
        ],
      }),
    );
    expect(over.map((l) => l.kind)).toEqual(["over"]);
  });
});

describe("J5 the rows", () => {
  const b = board({
    shifts: [
      shift(
        "s1",
        "2027-01-11",
        [
          person("a1", {
            kind: "booking",
            state: "accepted",
            personKey: "b:z1",
            name: "Zoë Zzp",
          }),
          person("a2", {
            kind: "crew",
            state: "crew",
            personKey: "c:Kim",
            name: "Kim Crew",
          }),
          // A place on Aangevraagd has no name and no row.
          person("a3", {
            kind: "crew",
            state: "requested",
            personKey: "c:a3",
            name: null,
          }),
        ],
        { needs: [{ roleId: "r1", count: 4, inquired: 0 }] },
      ),
      shift(
        "s2",
        "2027-01-12",
        [
          person("a4", {
            roleId: "r2",
            personKey: "m:m2",
            name: "Bram Akkers",
          }),
        ],
        {
          projectId: "p2",
          needs: [{ roleId: "r2", count: 1, inquired: 0 }],
        },
      ),
    ],
  });

  it("per person: first the own people, also who stands nowhere, then zzp'ers and crew, each on name", () => {
    const groups = personGroups(b);
    expect(groups.map((g) => g.who)).toEqual(["staff", "workers", "crew"]);
    expect(groups[0]!.rows.map((r) => r.name)).toEqual([
      "Bram Akkers",
      "Eva de Vries",
    ]);
    expect(groups[0]!.rows[1]!.cells.size).toBe(0);
    expect(groups[1]!.rows.map((r) => r.name)).toEqual(["Zoë Zzp"]);
    expect(groups[2]!.rows.map((r) => r.name)).toEqual(["Kim Crew"]);
  });

  it("filters on name, who, project, role by its name, open places and clashes", () => {
    expect(
      personGroups(b, { ...noFilter, search: "bram" }).flatMap((g) =>
        g.rows.map((r) => r.name),
      ),
    ).toEqual(["Bram Akkers"]);
    expect(
      personGroups(b, { ...noFilter, who: "crew" }).flatMap((g) =>
        g.rows.map((r) => r.name),
      ),
    ).toEqual(["Kim Crew"]);
    // A filter on the shifts leaves out who stands nowhere.
    expect(
      personGroups(b, { ...noFilter, project: "p2" }).flatMap((g) =>
        g.rows.map((r) => r.name),
      ),
    ).toEqual(["Bram Akkers"]);
    // Stagehand is r1 on one project and r2 on the other: the same role for the planner.
    expect(roleChoices(b)).toEqual(["Stagehand"]);
    expect(filterShifts(b, { ...noFilter, role: "Stagehand" })).toHaveLength(2);
    expect(
      filterShifts(b, { ...noFilter, onlyOpen: true }).map((s) => s.id),
    ).toEqual(["s1"]);
    expect(
      filterShifts(b, { ...noFilter, onlyClashes: true }).flatMap(
        (s) => s.people,
      ),
    ).toEqual([]);
  });

  it("per project: a row per project, a cell with 3 van 4 and its open places; no days says so", () => {
    const rows = projectRows(
      board({
        projects: [
          ...b.projects,
          {
            ...b.projects[0]!,
            id: "p3",
            name: "Zonder dagen",
            hasShifts: false,
          },
        ],
        shifts: b.shifts,
      }),
    );
    expect(rows.map((r) => r.project.name)).toEqual([
      "Andre Rieu",
      "Festival Noord",
      "Zonder dagen",
    ]);
    const cell = rows[0]!.cells.get("2027-01-11")![0]!;
    expect({
      filled: cell.filled,
      needed: cell.needed,
      open: cell.open,
    }).toEqual({ filled: 2, needed: 4, open: 1 });
    expect(rows[2]!.cells.size).toBe(0);
  });
});
