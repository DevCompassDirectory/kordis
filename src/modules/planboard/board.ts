// J5 Het Planbord (O.58, proef bedrijf/planbord.html): who stands where in a week, over all projects of the company.
// Read with planning_board (0145), which gives null without the right and at most 31 days. The board changes
// nothing (J5 4): there is no function to write. Never a price, a rate or the outcome of a dossier (J5 6).
// Pure functions: the page and its parts read from here, so the count, Wat open is and the grid agree.
import { useQuery } from "@tanstack/react-query";
import { getSupabase } from "~/core/data/supabase";
import { addDays, today } from "~/core/i18n/format";
import { shiftTimeZone, weekStart } from "~/core/patterns";
import { href } from "~/core/routing/paths";
import { type SlotState, slotCount, slotState } from "~/core/status/slot";

export type BoardClash =
  | { kind: "own_project"; projectId: string; projectName: string }
  | { kind: "busy" };

export interface BoardPerson {
  id: string;
  kind: "employee" | "booking" | "crew";
  roleId: string;
  state: string | null;
  /** Vast: the planner made the place firm (3.197). */
  confirmedAt: string | null;
  /** The own times of this place, which can differ from the shift: clashes and cells read these (0145). */
  startsAt: string;
  endsAt: string;
  /** One row per person: m: an own member, b: a zzp'er, c: crew by its supplier and its name. */
  personKey: string;
  name: string | null;
  /** Only at crew: via whom he comes, and whether it is the supplier himself (0145). */
  supplierId: string | null;
  supplierName: string | null;
  supplierSelf: boolean | null;
  /** Never for crew of a supplier (J5 3). */
  clash: BoardClash | null;
}

export interface BoardNeed {
  roleId: string;
  count: number;
  /** Asked and no answer yet. */
  asked: number;
  /** A yes that stands on no place yet: there are names to choose from. */
  yes: number;
}

export interface BoardShift {
  id: string;
  projectId: string;
  day: string;
  name: string;
  startsAt: string;
  endsAt: string;
  needs: BoardNeed[];
  people: BoardPerson[];
}

export interface BoardProject {
  id: string;
  name: string;
  city: string | null;
  startsOn: string;
  endsOn: string;
  /** False: Nog geen dagen, with the way to Dagen (J5 3). */
  hasShifts: boolean;
  roles: Array<{ id: string; name: string }>;
}

export interface BoardMember {
  key: string;
  name: string | null;
  /** His access: owner, planner, project_lead, employee. */
  role: string;
  /** The days he is busy in his own agenda, without why. */
  busy: string[];
}

export interface Board {
  from: string;
  to: string;
  projects: BoardProject[];
  shifts: BoardShift[];
  /** The own people, also who stands nowhere this week. */
  members: BoardMember[];
}

export async function fetchBoard(
  orgId: string,
  from: string,
  to: string,
): Promise<Board | null> {
  const client = getSupabase();
  if (!client) throw new Error("Supabase is not configured");
  const { data, error } = await client.rpc("planning_board", {
    p_org: orgId,
    p_from: from,
    p_to: to,
  });
  if (error) throw error;
  return (data as unknown as Board | null) ?? null;
}

export const boardKey = (orgId: string | null, from: string) => [
  "planningBoard",
  orgId,
  from,
];

/** The board of the week that begins on a Monday: another week reads again (J5 4). */
export function useBoard(orgId: string | null, from: string) {
  return useQuery({
    queryKey: boardKey(orgId, from),
    queryFn: () => fetchBoard(orgId!, from, addDays(from, 6)),
    enabled: orgId !== null,
  });
}

/** ?week= in the address: a day, as the Monday of its week; anything else is this week. */
export function weekFromAddress(value: string | null, today: string): string {
  if (value && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const day = new Date(`${value}T00:00:00Z`);
    if (!Number.isNaN(day.getTime()) && day.toISOString().startsWith(value))
      return weekStart(value);
  }
  return weekStart(today);
}

/** The seven days of the week, Monday first. */
export function weekDays(from: string): string[] {
  return Array.from({ length: 7 }, (_, i) => addDays(from, i));
}

/** Inplannen of the project with the shift chosen: ?shift= (J5 4). */
export function teamHref(projectId: string, shiftId: string): string {
  return `${href("projectTeam", { id: projectId })}?shift=${encodeURIComponent(shiftId)}`;
}

/** Uitvragen of the project. */
export function askHref(projectId: string): string {
  return href("projectAsk", { id: projectId });
}

/** Dagen of a project that has none yet. */
export function daysHref(projectId: string): string {
  return href("projectDays", { id: projectId });
}

/** The word of a place, or null when it holds nothing. */
export function personState(p: BoardPerson): SlotState | null {
  return slotState({ kind: p.kind, state: p.state });
}

/** A clash is never shown at crew of a supplier, whatever comes from the database. */
export function personClash(p: BoardPerson): BoardClash | null {
  return p.kind === "crew" ? null : p.clash;
}

/** The shift as this person has it: with the own times of his place, as his agenda and the clash check read it. */
export function placeShift(shift: BoardShift, person: BoardPerson): BoardShift {
  return { ...shift, startsAt: person.startsAt, endsAt: person.endsAt };
}

/** Changed and not answered yet: new times for a zzp'er, or a change at the supplier for crew. Only to show:
 * the place stays vast or voorlopig as it was. */
export function awaitsAnswer(p: BoardPerson): boolean {
  const s = personState(p);
  return s === "awaiting_times" || s === "crew_change";
}

/** Vast or voorlopig: the shape of a cell. Vast is a place the planner made firm, as in Inplannen (3.197);
 * new times the supplier has not answered yet leave it vast. */
export type PlaceForm = "firm" | "provisional";

export function placeForm(p: BoardPerson): PlaceForm {
  return p.confirmedAt != null ? "firm" : "provisional";
}

/** Who fills a place: a person with a state that holds it. Uitgenodigd, Aangevraagd and Afgemeld do not. */
const stands = (p: BoardPerson) => {
  const s = personState(p);
  return (
    s !== null &&
    s !== "signed_off" &&
    s !== "invited" &&
    s !== "requested" &&
    s !== "inquired"
  );
};

export type Who = "staff" | "workers" | "crew";

export function whoOf(person: Pick<BoardPerson, "kind">): Who {
  return person.kind === "employee"
    ? "staff"
    : person.kind === "booking"
      ? "workers"
      : "crew";
}

/* ----- The count of a place (J5 3.2) ----- */

export interface PlaceCount {
  needed: number;
  /** Who stands on a needed place, vast or voorlopig; more people than needed do not count twice. */
  filled: number;
  /** A place without anyone, also when someone is asked for it. */
  open: number;
  /** Of the open places, asked and no answer yet. */
  asked: number;
  /** A yes that stands nowhere yet. */
  yes: number;
  over: number;
}

export function needCount(shift: BoardShift, need: BoardNeed): PlaceCount {
  const people = shift.people.filter((p) => p.roleId === need.roleId);
  const c = slotCount(
    need.count,
    people.map((p) => (stands(p) ? personState(p) : null)),
    need.asked,
  );
  return {
    needed: need.count,
    filled: c.filled - c.over,
    open: c.open + c.asked,
    asked: c.asked,
    yes: need.yes,
    over: c.over,
  };
}

const zero: PlaceCount = { needed: 0, filled: 0, open: 0, asked: 0, yes: 0, over: 0 };

function add(a: PlaceCount, b: PlaceCount): PlaceCount {
  return {
    needed: a.needed + b.needed,
    filled: a.filled + b.filled,
    open: a.open + b.open,
    asked: a.asked + b.asked,
    yes: a.yes + b.yes,
    over: a.over + b.over,
  };
}

export function shiftCount(shift: BoardShift): PlaceCount {
  return shift.needs.map((need) => needCount(shift, need)).reduce(add, zero);
}

/* ----- Clashes ----- */

export interface ClashPlace {
  shift: BoardShift;
  person: BoardPerson;
}

export interface ClashLine {
  key: string;
  name: string;
  day: string;
  /** The place the button opens: the voorlopig one, else the earliest shift. */
  open: ClashPlace;
  /** The other own place, for the small link; null for a clash from outside the company. */
  other: ClashPlace | null;
}

const overlaps = (a: BoardPerson, b: BoardPerson) =>
  a.startsAt < b.endsAt && b.startsAt < a.endsAt;

/** Which of two places the button opens: voorlopig goes before vast, then the earliest shift. */
function firstToSolve(a: ClashPlace, b: ClashPlace): [ClashPlace, ClashPlace] {
  const fa = placeForm(a.person);
  const fb = placeForm(b.person);
  if (fa !== fb) return fa === "provisional" ? [a, b] : [b, a];
  return a.person.startsAt <= b.person.startsAt ? [a, b] : [b, a];
}

/**
 * One line per clash. Two own places of one person clash with each other: one line, with both places. A clash
 * from outside the company has one place. The pair is read from the own times of each place, as assignment_clash
 * does, and only among places that hold a clash themselves, so a place he signed off from is never the other one.
 * The places carry the person's own times. On date.
 */
export function clashLines(board: Board): ClashLine[] {
  const lines: ClashLine[] = [];
  const seen = new Set<string>();
  for (const shift of board.shifts) {
    for (const person of shift.people) {
      const clash = personClash(person);
      if (!clash || personState(person) === null || seen.has(person.id))
        continue;
      seen.add(person.id);
      const here = { shift: placeShift(shift, person), person };
      let pair: ClashPlace | null = null;
      if (clash.kind === "own_project") {
        for (const s of board.shifts) {
          if (s.id === shift.id || s.projectId !== clash.projectId) continue;
          const p = s.people.find(
            (x) =>
              x.personKey === person.personKey &&
              !seen.has(x.id) &&
              personClash(x) !== null &&
              personState(x) !== null &&
              overlaps(x, person),
          );
          if (p) {
            pair = { shift: placeShift(s, p), person: p };
            seen.add(p.id);
            break;
          }
        }
      }
      const [open, other] = pair ? firstToSolve(here, pair) : [here, null];
      lines.push({
        key: `clash:${person.id}`,
        name: person.name ?? "",
        // The day of the place the button opens, which need not be the one found first (a night into the next day).
        day: open.shift.day,
        open,
        other,
      });
    }
  }
  return lines.sort(
    (a, b) =>
      a.day.localeCompare(b.day) ||
      a.open.shift.startsAt.localeCompare(b.open.shift.startsAt) ||
      a.key.localeCompare(b.key),
  );
}

/* ----- The count of the week (J5 3.2) ----- */

export interface BoardCount {
  projects: number;
  slots: number;
  filled: number;
  open: number;
  asked: number;
  over: number;
  clashes: number;
}

export function boardCount(board: Board): BoardCount {
  const sum = board.shifts.map(shiftCount).reduce(add, zero);
  return {
    projects: board.projects.length,
    slots: sum.needed,
    filled: sum.filled,
    open: sum.open,
    asked: sum.asked,
    over: sum.over,
    clashes: clashLines(board).length,
  };
}

/** Alle plekken zijn bezet en niemand staat dubbel. */
export function allFilled(c: BoardCount): boolean {
  return c.slots > 0 && c.open === 0 && c.over === 0 && c.clashes === 0;
}

/* ----- Wat open is (J5 3.3) ----- */

/** What the button of a bundle of open places does: it follows the state. */
export type OpenNext = "team" | "ask" | "askNew";

export interface OpenBundle {
  key: string;
  projectId: string;
  shiftName: string;
  roleId: string;
  /** The days, on date. */
  days: string[];
  open: number;
  asked: number;
  yes: number;
  /** The first shift of the bundle, for ?shift=. */
  first: BoardShift;
  next: OpenNext;
}

export interface OverLine {
  key: string;
  shift: BoardShift;
  roleId: string;
  count: number;
}

/**
 * The open places of the week, one line per project, shift and role: 4 open plekken over vr 15, za 16 and zo 17.
 * A yes that stands nowhere yet goes to Inplannen, asked without an answer to Uitvragen, the rest to Uitvragen to
 * ask someone.
 */
export function openBundles(board: Board): OpenBundle[] {
  const bundles = new Map<string, OpenBundle>();
  for (const shift of board.shifts) {
    for (const need of shift.needs) {
      const c = needCount(shift, need);
      if (c.open === 0) continue;
      const key = `open:${shift.projectId}:${shift.name}:${need.roleId}`;
      const b = bundles.get(key);
      if (b) {
        if (!b.days.includes(shift.day)) b.days.push(shift.day);
        b.open += c.open;
        b.asked += c.asked;
        b.yes += c.yes;
        if (shift.startsAt < b.first.startsAt) b.first = shift;
      } else {
        bundles.set(key, {
          key,
          projectId: shift.projectId,
          shiftName: shift.name,
          roleId: need.roleId,
          days: [shift.day],
          open: c.open,
          asked: c.asked,
          yes: c.yes,
          first: shift,
          next: "askNew",
        });
      }
    }
  }
  return [...bundles.values()]
    .map((b) => ({
      ...b,
      days: b.days.sort(),
      next: (b.yes > 0 ? "team" : b.asked > 0 ? "ask" : "askNew") as OpenNext,
    }))
    .sort(
      (a, b) =>
        a.first.startsAt.localeCompare(b.first.startsAt) ||
        a.key.localeCompare(b.key),
    );
}

/** More people on a shift than needed: the planner chooses who stays, in Inplannen. */
export function overLines(board: Board): OverLine[] {
  const lines: OverLine[] = [];
  for (const shift of board.shifts)
    for (const need of shift.needs) {
      const c = needCount(shift, need);
      if (c.over > 0)
        lines.push({
          key: `over:${shift.id}:${need.roleId}`,
          shift,
          roleId: need.roleId,
          count: c.over,
        });
    }
  return lines;
}

/* ----- Filters (J5 3.4) ----- */

export type Show = "all" | "open" | "clash";

export interface BoardFilter {
  search: string;
  project: string | null;
  who: Who | null;
  show: Show;
}

export const noFilter: BoardFilter = {
  search: "",
  project: null,
  who: null,
  show: "all",
};

const lower = (s: string | null | undefined) =>
  (s ?? "").toLocaleLowerCase("nl");

/**
 * The shifts and the people the filters keep. Alleen open plekken keeps the shifts with an open place, Alleen
 * botsingen the people with a clash. Wie and the name narrow the people. The count and Wat open is stay those of
 * the whole week.
 */
export function filterShifts(
  board: Board,
  filter: BoardFilter,
  options: { people: boolean } = { people: true },
): BoardShift[] {
  const search = lower(filter.search).trim();
  const out: BoardShift[] = [];
  for (const shift of board.shifts) {
    if (filter.project && shift.projectId !== filter.project) continue;
    if (filter.show === "open" && shiftCount(shift).open === 0) continue;
    let people = shift.people;
    if (options.people) {
      if (filter.who) people = people.filter((p) => whoOf(p) === filter.who);
      if (filter.show === "clash")
        people = people.filter((p) => personClash(p) !== null);
      if (search) people = people.filter((p) => lower(p.name).includes(search));
    } else if (
      filter.show === "clash" &&
      !people.some((p) => personClash(p))
    ) {
      continue;
    }
    out.push({ ...shift, people });
  }
  return out;
}

/** Whether a filter narrows the shifts, so the own people without anything this week are left out. */
const narrowsShifts = (f: BoardFilter) =>
  f.project !== null || f.show !== "all";

/* ----- Per persoon (J5 3.5) ----- */

export interface PersonEntry {
  shift: BoardShift;
  person: BoardPerson;
}

/** What stands under the name: the access of an own member, zzp'er, met mensen, or via {voornaam}. */
export type RowSub =
  | { kind: "role"; role: string }
  | { kind: "worker" }
  | { kind: "supplier" }
  | { kind: "via"; name: string };

export interface PersonRow {
  key: string;
  name: string;
  sub: RowSub;
  /**
   * The days an own member is not free: busy in his own agenda, or on a place this week in any project, also one
   * a filter hides. There the empty cell does not say kan. A place he signed off from leaves him free.
   */
  busy: Set<string>;
  /** Only own members say kan on a free day. */
  canBeFree: boolean;
  /** Per day the places of this person. */
  cells: Map<string, PersonEntry[]>;
}

export interface PersonGroup {
  key: string;
  who: Who;
  /** The name of the supplier, for Via {leverancier}. */
  supplier: string | null;
  rows: PersonRow[];
}

const byName = (a: { name: string }, b: { name: string }) =>
  a.name.localeCompare(b.name, "nl");

const firstName = (name: string | null) => (name ?? "").trim().split(/\s+/)[0] ?? "";

/**
 * First the own people, also who stands nowhere this week, so the planner sees who can still. Then the zzp'ers, then
 * per supplier his crew, with the supplier himself on top. Within each group by name: the board ranks nobody (J5 3,
 * J2 8). Crew without a name yet (a place on Aangevraagd) has no row, as in Inplannen.
 */
export function personGroups(
  board: Board,
  filter: BoardFilter = noFilter,
): PersonGroup[] {
  const rows = new Map<string, PersonRow & { group: string }>();
  const groupOf = new Map<string, PersonGroup>();
  const search = lower(filter.search).trim();
  const members = new Map(board.members.map((m) => [m.key, m]));
  // Read from the whole week, never from the filtered shifts: a planner who looks at one project must not see kan
  // on a day the person works elsewhere.
  const taken = new Map<string, Set<string>>();
  for (const shift of board.shifts)
    for (const person of shift.people) {
      if (person.kind !== "employee" || !stands(person)) continue;
      const days = taken.get(person.personKey) ?? new Set<string>();
      days.add(shift.day);
      // A night that runs into the next day takes that day too.
      days.add(today(new Date(Date.parse(person.endsAt) - 1), shiftTimeZone));
      taken.set(person.personKey, days);
    }
  const memberRow = (key: string, name: string | null) => {
    const m = members.get(key);
    return {
      key,
      name: name ?? m?.name ?? "",
      sub: { kind: "role", role: m?.role ?? "employee" } as RowSub,
      busy: new Set([...(m?.busy ?? []), ...(taken.get(key) ?? [])]),
      canBeFree: true,
      cells: new Map<string, PersonEntry[]>(),
      group: "staff",
    };
  };
  const showFree =
    !narrowsShifts(filter) && (filter.who === null || filter.who === "staff");
  if (showFree) {
    for (const m of board.members) {
      if (search && !lower(m.name).includes(search)) continue;
      rows.set(m.key, memberRow(m.key, m.name));
    }
  }
  for (const shift of filterShifts(board, filter)) {
    for (const person of shift.people) {
      if (personState(person) === null || person.state === "signed_off")
        continue;
      if (person.kind === "crew" && person.name === null) continue;
      let row = rows.get(person.personKey);
      if (!row) {
        const who = whoOf(person);
        const group =
          who === "crew" ? `crew:${person.supplierId ?? ""}` : who;
        row =
          who === "staff"
            ? memberRow(person.personKey, person.name)
            : {
                key: person.personKey,
                name: person.name ?? "",
                sub:
                  who === "workers"
                    ? { kind: "worker" }
                    : person.supplierSelf
                      ? { kind: "supplier" }
                      : {
                          kind: "via",
                          name: firstName(person.supplierName),
                        },
                busy: new Set(),
                canBeFree: false,
                cells: new Map(),
                group,
              };
        rows.set(person.personKey, row);
        if (!groupOf.has(group))
          groupOf.set(group, {
            key: group,
            who,
            supplier: who === "crew" ? (person.supplierName ?? "") : null,
            rows: [],
          });
      }
      const cell = row.cells.get(shift.day) ?? [];
      cell.push({ shift: placeShift(shift, person), person });
      cell.sort((a, b) => a.shift.startsAt.localeCompare(b.shift.startsAt));
      row.cells.set(shift.day, cell);
    }
  }
  if (!groupOf.has("staff"))
    groupOf.set("staff", { key: "staff", who: "staff", supplier: null, rows: [] });
  for (const { group, ...row } of rows.values()) groupOf.get(group)?.rows.push(row);
  const rank = (g: PersonGroup) => (g.who === "staff" ? 0 : g.who === "workers" ? 1 : 2);
  return [...groupOf.values()]
    .filter((g) => g.rows.length > 0)
    .map((g) => ({
      ...g,
      rows: g.rows.sort(
        (a, b) =>
          Number(b.sub.kind === "supplier") - Number(a.sub.kind === "supplier") ||
          byName(a, b),
      ),
    }))
    .sort(
      (a, b) =>
        rank(a) - rank(b) ||
        (a.supplier ?? "").localeCompare(b.supplier ?? "", "nl"),
    );
}

/* ----- Per project (J5 3.5) ----- */

export interface ProjectCell {
  shift: BoardShift;
  /** Who stands on a needed place against the places: 3 van 4. */
  filled: number;
  needed: number;
  open: number;
}

export interface ProjectRow {
  project: BoardProject;
  cells: Map<string, ProjectCell[]>;
}

/** The projects as rows, in the order of the database (start, then name), with per day its shifts. */
export function projectRows(
  board: Board,
  filter: BoardFilter = noFilter,
): ProjectRow[] {
  const search = lower(filter.search).trim();
  const shifts = filterShifts(board, filter, { people: false });
  const narrowed = narrowsShifts(filter);
  const rows: ProjectRow[] = [];
  for (const project of board.projects) {
    if (filter.project && project.id !== filter.project) continue;
    if (search && !lower(project.name).includes(search)) continue;
    const own = shifts.filter((s) => s.projectId === project.id);
    // A filter on open places or clashes keeps only the projects it finds; a project without days stays only
    // without such a filter.
    if (narrowed && own.length === 0) continue;
    const cells = new Map<string, ProjectCell[]>();
    for (const shift of own) {
      const c = shiftCount(shift);
      const cell = cells.get(shift.day) ?? [];
      cell.push({ shift, filled: c.filled, needed: c.needed, open: c.open });
      cells.set(shift.day, cell);
    }
    rows.push({ project, cells });
  }
  return rows;
}

/* ----- The rest ----- */

/** The roles of all projects of the week, by id, for the names. */
export function roleNames(board: Board): Map<string, string> {
  return new Map(
    board.projects.flatMap((p) => p.roles.map((r) => [r.id, r.name] as const)),
  );
}

/** No projects in this week: nothing to show, not even a project without days. */
export function boardEmpty(board: Board): boolean {
  return board.shifts.length === 0 && board.projects.every((p) => p.hasShifts);
}

/** The filters from the address, also from an old link: ?open=1 and ?botsing=1 are ?toon=, ?rol= is left out. */
export function filterFromAddress(
  params: URLSearchParams,
  projects: Set<string>,
): BoardFilter {
  const toon = params.get("toon");
  const who = params.get("wie");
  const project = params.get("project");
  return {
    search: params.get("zoek") ?? "",
    project: project && projects.has(project) ? project : null,
    who: who === "staff" || who === "workers" || who === "crew" ? who : null,
    show:
      toon === "open" || params.get("open") === "1"
        ? "open"
        : toon === "botsing" || params.get("botsing") === "1"
          ? "clash"
          : "all",
  };
}
