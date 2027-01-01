// J5 Het Planbord (O.58): the sums of the board, without a screen.
import { describe, expect, it } from "vitest";
import {
  awaitsAnswer,
  allFilled,
  boardCount,
  boardEmpty,
  clashLines,
  filterFromAddress,
  filterShifts,
  noFilter,
  openBundles,
  overLines,
  personGroups,
  placeForm,
  projectRows,
  teamHref,
  weekFromAddress,
} from "~/modules/planboard/board";
import { board, crew, person, shift } from "~/modules/planboard/fixtures.test-data";

const need = (count: number, asked = 0, yes = 0, roleId = "r1") => ({ roleId, count, asked, yes });

describe("J5 the week and the address", () => {
  it("takes the Monday of the day, and this week for anything else", () => {
    expect(weekFromAddress("2027-01-11", "2026-12-26")).toBe("2027-01-11");
    expect(weekFromAddress("2027-01-14", "2026-12-26")).toBe("2027-01-11");
    expect(weekFromAddress("2027-02-31", "2026-12-26")).toBe("2026-12-21");
    expect(weekFromAddress("morgen", "2026-12-26")).toBe("2026-12-21");
    expect(weekFromAddress(null, "2026-12-26")).toBe("2026-12-21");
  });

  it("Inplannen carries the shift in the address", () => {
    expect(teamHref("p1", "s1")).toBe("/projecten/p1/team?shift=s1");
  });

  it("reads the filters, also an old link with ?open=1 or ?botsing=1", () => {
    const ids = new Set(["p1"]);
    expect(filterFromAddress(new URLSearchParams("zoek=eva&project=p1&wie=crew&toon=botsing"), ids)).toEqual({
      search: "eva",
      project: "p1",
      who: "crew",
      show: "clash",
    });
    expect(filterFromAddress(new URLSearchParams("open=1&project=p9&wie=iets&rol=Stagehand"), ids)).toEqual({
      ...noFilter,
      show: "open",
    });
    expect(filterFromAddress(new URLSearchParams("botsing=1"), ids).show).toBe("clash");
  });
});

describe("J5 the count", () => {
  it("bezet is vast and voorlopig, open counts the asked places too, more than needed counts once", () => {
    const b = board({
      shifts: [
        shift("s1", "2027-01-11", [person("a1"), person("a2", { kind: "booking", state: "invited", personKey: "b:z1", name: "Sven" })]),
        shift("s2", "2027-01-12", [person("a3", { state: "signed_off" })], { needs: [need(2, 1)] }),
        shift("s3", "2027-01-13", [
          person("a4", { confirmedAt: "2027-01-01T10:00:00Z" }),
          person("a5", { personKey: "m:m2", name: "Bram" }),
          person("a6", { kind: "booking", state: "accepted", personKey: "b:z1", name: "Sven" }),
        ]),
      ],
    });
    const c = boardCount(b);
    expect(c.projects).toBe(2);
    expect(c.slots).toBe(6);
    expect(c.filled).toBe(3);
    // s1 one open, s2 two open of which one asked.
    expect(c.open).toBe(3);
    expect(c.asked).toBe(1);
    expect(c.over).toBe(1);
    expect(c.clashes).toBe(0);
    expect(allFilled(c)).toBe(false);
  });

  it("all filled and nobody twice", () => {
    const c = boardCount(board({ shifts: [shift("s1", "2027-01-11", [person("a1"), person("a2", { personKey: "m:m2" })])] }));
    expect(allFilled(c)).toBe(true);
  });

  it("a project without days does not count in the places, and an empty week is empty", () => {
    expect(boardEmpty(board())).toBe(true);
    const noDays = board({ projects: [{ ...board().projects[0]!, hasShifts: false }] });
    expect(boardEmpty(noDays)).toBe(false);
    expect(boardCount(noDays).slots).toBe(0);
  });

  it("a change waits for an answer at awaiting_times and crew_change only", () => {
    expect(awaitsAnswer(person("a", { kind: "booking", state: "awaiting_times" }))).toBe(true);
    expect(awaitsAnswer(crew("a", "Kim", { state: "crew_change" }))).toBe(true);
    expect(awaitsAnswer(person("a", { kind: "booking", state: "accepted" }))).toBe(false);
    expect(awaitsAnswer(crew("a", "Kim"))).toBe(false);
  });

  it("vast is a firm place, voorlopig the rest, and new times at the supplier leave it vast, as in Inplannen", () => {
    expect(placeForm(person("a", { confirmedAt: "2027-01-01T10:00:00Z" }))).toBe("firm");
    expect(placeForm(person("a"))).toBe("provisional");
    expect(placeForm(crew("a", "Kim", { confirmedAt: "2027-01-01T10:00:00Z", state: "crew_change" }))).toBe("firm");
  });
});

describe("J5 clashes", () => {
  const own = board({
    shifts: [
      shift("s1", "2027-01-12", [
        person("a1", {
          confirmedAt: "2027-01-01T10:00:00Z",
          clash: { kind: "own_project", projectId: "p2", projectName: "Festival Noord" },
        }),
        person("a2", { personKey: "m:m2", name: "Bram" }),
      ]),
      shift(
        "s2",
        "2027-01-12",
        [person("a3", { roleId: "r2", clash: { kind: "own_project", projectId: "p1", projectName: "Andre Rieu" } })],
        { projectId: "p2", needs: [need(1, 0, 0, "r2")] },
      ),
      shift("s3", "2027-01-13", [
        person("a4", { kind: "booking", state: "accepted", personKey: "b:z1", name: "Sven", clash: { kind: "busy" } }),
        // Crew of a supplier never has a clash, whatever comes from the database.
        crew("a5", "Kim", { clash: { kind: "busy" } }),
      ]),
    ],
  });

  it("two own places are one clash; the button opens the voorlopig one; from outside the company one place", () => {
    const lines = clashLines(own);
    expect(lines).toHaveLength(2);
    // a1 on s1 is vast, a3 on s2 voorlopig: solve at s2, or at s1.
    expect(lines[0]!.open.shift.id).toBe("s2");
    expect(lines[0]!.other?.shift.id).toBe("s1");
    expect(lines[1]!.open.person.id).toBe("a4");
    expect(lines[1]!.other).toBeNull();
    expect(boardCount(own).clashes).toBe(2);
  });

  it("with the same shape the earliest shift is the one to open", () => {
    const b = board({
      shifts: [
        shift("s1", "2027-01-12", [person("a1", { clash: { kind: "own_project", projectId: "p2", projectName: "x" } })], {
          startsAt: "2027-01-12T10:00:00Z",
        }),
        shift("s2", "2027-01-12", [person("a2", { clash: { kind: "own_project", projectId: "p1", projectName: "y" } })], {
          projectId: "p2",
          startsAt: "2027-01-12T08:00:00Z",
        }),
      ],
    });
    expect(clashLines(b)[0]!.open.shift.id).toBe("s2");
  });

  it("reads the pair from the own times of the person, not from the times of the shifts", () => {
    // The shifts touch (08:00 to 17:00 and 17:00 to 23:00), but Eva's place on s1 runs to 19:00.
    const clash = (projectId: string) => ({ kind: "own_project" as const, projectId, projectName: "x" });
    const b = board({
      shifts: [
        shift("s1", "2027-01-12", [person("a1", { clash: clash("p2"), endsAt: "2027-01-12T18:00:00Z" })], {
          startsAt: "2027-01-12T07:00:00Z",
          endsAt: "2027-01-12T16:00:00Z",
        }),
        shift("s2", "2027-01-12", [person("a2", { clash: clash("p1") })], {
          projectId: "p2",
          startsAt: "2027-01-12T16:00:00Z",
          endsAt: "2027-01-12T22:00:00Z",
        }),
      ],
    });
    const lines = clashLines(b);
    expect(lines).toHaveLength(1);
    expect(boardCount(b).clashes).toBe(1);
    // The text of the place says Eva's own end, 19:00 in Dutch time.
    const a1 = [lines[0]!.open, lines[0]!.other!].find((p) => p.person.id === "a1")!;
    expect(a1.shift.endsAt).toBe("2027-01-12T18:00:00Z");
  });

  it("names the day of the place the button opens, also for a night into the next day", () => {
    const clash = (projectId: string) => ({ kind: "own_project" as const, projectId, projectName: "x" });
    // Friday 20:00 to Saturday 04:00, vast; Saturday 02:00 to 08:00, voorlopig: solve on Saturday.
    const b = board({
      shifts: [
        shift("s1", "2027-01-15", [person("a1", { confirmedAt: "2027-01-01T10:00:00Z", clash: clash("p2") })], {
          startsAt: "2027-01-15T19:00:00Z",
          endsAt: "2027-01-16T03:00:00Z",
        }),
        shift("s2", "2027-01-16", [person("a2", { clash: clash("p1") })], {
          projectId: "p2",
          startsAt: "2027-01-16T01:00:00Z",
          endsAt: "2027-01-16T07:00:00Z",
        }),
      ],
    });
    const [line] = clashLines(b);
    expect(line!.open.shift.id).toBe("s2");
    expect(line!.day).toBe("2027-01-16");
  });

  it("never pairs with a place he signed off from", () => {
    const clash = (projectId: string) => ({ kind: "own_project" as const, projectId, projectName: "x" });
    const b = board({
      shifts: [
        shift("s1", "2027-01-12", [person("a1", { clash: clash("p2") })]),
        // Signed off from s2, on at s3: the clash is with s3.
        shift("s2", "2027-01-12", [person("a2", { state: "signed_off" })], { projectId: "p2" }),
        shift("s3", "2027-01-12", [person("a3", { clash: clash("p1") })], { projectId: "p2" }),
      ],
    });
    const lines = clashLines(b);
    expect(lines).toHaveLength(1);
    expect([lines[0]!.open.shift.id, lines[0]!.other?.shift.id].sort()).toEqual(["s1", "s3"]);
  });
});

describe("J5 Wat open is", () => {
  it("bundles open places per project, shift and role over the week, and the button follows the state", () => {
    const b = board({
      shifts: [
        shift("s1", "2027-01-15", [person("a1")], { needs: [need(2, 0, 1)] }),
        shift("s2", "2027-01-16", [], { needs: [need(2)] }),
        shift("s3", "2027-01-16", [], { name: "Afbouw", needs: [need(3, 3)] }),
        shift("s4", "2027-01-17", [], { name: "Show", needs: [need(1)] }),
        shift("s5", "2027-01-11", [person("a2"), person("a3", { personKey: "m:m2" })]),
      ],
    });
    const bundles = openBundles(b);
    expect(bundles.map((x) => [x.shiftName, x.days, x.open, x.next])).toEqual([
      ["Opbouw", ["2027-01-15", "2027-01-16"], 3, "team"],
      ["Afbouw", ["2027-01-16"], 3, "ask"],
      ["Show", ["2027-01-17"], 1, "askNew"],
    ]);
    expect(bundles[0]!.first.id).toBe("s1");
    expect(bundles[1]!.asked).toBe(3);
  });

  it("more people than needed has its own line", () => {
    const b = board({
      shifts: [shift("s1", "2027-01-11", [person("a1"), person("a2", { personKey: "m:m2" }), person("a3", { personKey: "m:m3" })])],
    });
    expect(overLines(b).map((l) => [l.shift.id, l.count])).toEqual([["s1", 1]]);
    expect(openBundles(b)).toEqual([]);
  });
});

describe("J5 the rows", () => {
  const b = board({
    shifts: [
      shift(
        "s1",
        "2027-01-11",
        [
          person("a1", { kind: "booking", state: "accepted", personKey: "b:z1", name: "Zoë Zzp" }),
          crew("a2", "Kim Crew"),
          crew("a6", "Ilse Verhoef", { supplierSelf: true }),
          // A place on Aangevraagd has no name and no row.
          crew("a3", "", { state: "requested", name: null, personKey: "c:a3" }),
        ],
        { needs: [need(4)] },
      ),
      shift("s2", "2027-01-12", [person("a4", { roleId: "r2", personKey: "m:m2", name: "Bram Akkers" })], {
        projectId: "p2",
        needs: [need(1, 0, 0, "r2")],
      }),
    ],
  });

  it("per person: own people, also who stands nowhere, then zzp'ers, then per supplier with himself on top", () => {
    const groups = personGroups(b);
    expect(groups.map((g) => g.key)).toEqual(["staff", "workers", "crew:o9"]);
    expect(groups[0]!.rows.map((r) => [r.name, r.sub])).toEqual([
      ["Bram Akkers", { kind: "role", role: "employee" }],
      ["Eva de Vries", { kind: "role", role: "project_lead" }],
    ]);
    expect(groups[0]!.rows[1]!.cells.size).toBe(0);
    expect(groups[0]!.rows[0]!.busy.has("2027-01-13")).toBe(true);
    expect(groups[0]!.rows[0]!.canBeFree).toBe(true);
    expect(groups[1]!.rows.map((r) => [r.name, r.sub.kind, r.canBeFree])).toEqual([["Zoë Zzp", "worker", false]]);
    expect(groups[2]!.supplier).toBe("Ilse Verhoef");
    expect(groups[2]!.rows.map((r) => [r.name, r.sub])).toEqual([
      ["Ilse Verhoef", { kind: "supplier" }],
      ["Kim Crew", { kind: "via", name: "Ilse" }],
    ]);
  });

  it("filters on name, who, project, open places and clashes", () => {
    const names = (f: Partial<typeof noFilter>) => personGroups(b, { ...noFilter, ...f }).flatMap((g) => g.rows.map((r) => r.name));
    expect(names({ search: "bram" })).toEqual(["Bram Akkers"]);
    expect(names({ who: "crew" })).toEqual(["Ilse Verhoef", "Kim Crew"]);
    // A filter on the shifts leaves out who stands nowhere.
    expect(names({ project: "p2" })).toEqual(["Bram Akkers"]);
    expect(filterShifts(b, { ...noFilter, show: "open" }).map((s) => s.id)).toEqual(["s1"]);
    expect(filterShifts(b, { ...noFilter, show: "clash" }).flatMap((s) => s.people)).toEqual([]);
  });

  it("a night into the next day takes that day too, and a cell carries the person's own times", () => {
    const w = board({
      shifts: [
        shift("s1", "2027-01-15", [person("a1", { startsAt: "2027-01-15T20:00:00Z", endsAt: "2027-01-16T05:00:00Z" })]),
      ],
    });
    const eva = personGroups(w)
      .flatMap((g) => g.rows)
      .find((r) => r.name === "Eva de Vries")!;
    expect(eva.busy.has("2027-01-16")).toBe(true);
    expect(eva.busy.has("2027-01-17")).toBe(false);
    expect(eva.cells.get("2027-01-15")![0]!.shift.startsAt).toBe("2027-01-15T20:00:00Z");
  });

  it("never says kan on a day the person works, also in a project a filter hides; signed off leaves him free", () => {
    const w = board({
      shifts: [
        shift("s1", "2027-01-11", [person("a1")]),
        shift("s2", "2027-01-12", [person("a2")], { projectId: "p2" }),
        shift("s3", "2027-01-13", [person("a3", { state: "signed_off" })]),
      ],
    });
    const eva = (f: Partial<typeof noFilter>) =>
      personGroups(w, { ...noFilter, ...f })
        .flatMap((g) => g.rows)
        .find((r) => r.name === "Eva de Vries")!;
    // Only project p2 in view: Monday is hidden, yet Eva works there, so no kan.
    const only = eva({ project: "p2" });
    expect([...only.cells.keys()]).toEqual(["2027-01-12"]);
    expect(only.busy.has("2027-01-11")).toBe(true);
    // Wednesday she signed off: she is free.
    expect(eva({}).busy.has("2027-01-13")).toBe(false);
  });

  it("per project: a row per project, a cell with 3 van 4 and its open places; no days says so", () => {
    const rows = projectRows(b);
    expect(rows.map((r) => r.project.id)).toEqual(["p1", "p2"]);
    const cell = rows[0]!.cells.get("2027-01-11")![0]!;
    expect([cell.filled, cell.needed, cell.open]).toEqual([3, 4, 1]);
    const noDays = board({ projects: [{ ...board().projects[0]!, hasShifts: false }] });
    expect(projectRows(noDays)[0]!.cells.size).toBe(0);
    expect(projectRows(noDays, { ...noFilter, show: "open" })).toEqual([]);
  });
});
