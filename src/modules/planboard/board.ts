// J5 Het Planbord (P.15): who stands where in a week, over all projects of the company. Read with planning_board
// (0088), which gives null without the right and at most 31 days. The board changes nothing (J5 4): there is no
// function to write. The places count as in Inhuur (J2 3), with slotState, slotCount and addCounts. Never a price,
// a rate or the outcome of a dossier (J5 6).
import { useQuery } from "@tanstack/react-query";
import { getSupabase } from "~/core/data/supabase";
import { addDays } from "~/core/i18n/format";
import { weekStart } from "~/core/patterns";
import { href } from "~/core/routing/paths";
import {
  addCounts,
  type SlotCount,
  type SlotState,
  slotCount,
  slotState,
} from "~/core/status/slot";

export type BoardClash =
  | { kind: "own_project"; projectId: string; projectName: string }
  | { kind: "busy" };

export interface BoardPerson {
  id: string;
  kind: "employee" | "booking" | "crew";
  roleId: string;
  state: string | null;
  /** One row per person: m: an own member, b: a zzp'er, c: crew by its name. */
  personKey: string;
  name: string | null;
  /** Never for crew of a supplier (J5 3). */
  clash: BoardClash | null;
}

export interface BoardNeed {
  roleId: string;
  count: number;
  inquired: number;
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

export interface Board {
  from: string;
  to: string;
  projects: BoardProject[];
  shifts: BoardShift[];
  /** The own people, also who stands nowhere this week. */
  members: Array<{ key: string; name: string | null }>;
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

/** Inhuur of the project with the shift chosen: ?shift= (J5 4). */
export function teamHref(projectId: string, shiftId: string): string {
  return `${href("projectTeam", { id: projectId })}?shift=${encodeURIComponent(shiftId)}`;
}

/** Dagen of a project that has none yet. */
export function daysHref(projectId: string): string {
  return href("projectDays", { id: projectId });
}

/** The word of a place, or null when it holds nothing. Crew is only crew of a supplier or a change there. */
export function personState(p: BoardPerson): SlotState | null {
  return slotState({ kind: p.kind, state: p.state });
}

/** A clash is never shown at crew of a supplier, whatever comes from the database. */
export function personClash(p: BoardPerson): BoardClash | null {
  return p.kind === "crew" ? null : p.clash;
}

/** The count of one role on a shift, or of all its roles. */
export function needCount(shift: BoardShift, need: BoardNeed): SlotCount {
  return slotCount(
    need.count,
    shift.people
      .filter((p) => p.roleId === need.roleId)
      .map((p) => personState(p)),
    need.inquired,
  );
}

export function shiftCount(shift: BoardShift): SlotCount {
  return addCounts(shift.needs.map((need) => needCount(shift, need)));
}

export type Who = "staff" | "workers" | "crew";

export function whoOf(person: Pick<BoardPerson, "kind">): Who {
  return person.kind === "employee"
    ? "staff"
    : person.kind === "booking"
      ? "workers"
      : "crew";
}

export function whoOfKey(key: string): Who {
  return key.startsWith("m:")
    ? "staff"
    : key.startsWith("b:")
      ? "workers"
      : "crew";
}

/* ----- Clashes ----- */

export interface ClashLine {
  key: string;
  /** The place the line is about, and with two own places the other one. */
  shift: BoardShift;
  person: BoardPerson;
  other: { shift: BoardShift; person: BoardPerson } | null;
}

const overlaps = (a: BoardShift, b: BoardShift) =>
  a.startsAt < b.endsAt && b.startsAt < a.endsAt;

/**
 * One line per clash. Two own places of one person clash with each other: that is one clash, with both places,
 * so the planner chooses which to open (J5 4). A clash from outside the company has one place.
 */
export function clashLines(board: Board): ClashLine[] {
  const lines: ClashLine[] = [];
  const seen = new Set<string>();
  for (const shift of board.shifts) {
    for (const person of shift.people) {
      const clash = personClash(person);
      if (!clash || personState(person) === null) continue;
      if (seen.has(person.id)) continue;
      seen.add(person.id);
      let other: ClashLine["other"] = null;
      if (clash.kind === "own_project") {
        for (const s of board.shifts) {
          if (s.projectId !== clash.projectId || s.id === shift.id) continue;
          if (!overlaps(s, shift)) continue;
          const p = s.people.find(
            (x) => x.personKey === person.personKey && !seen.has(x.id),
          );
          if (p) {
            other = { shift: s, person: p };
            seen.add(p.id);
            break;
          }
        }
      }
      lines.push({ key: `clash:${person.id}`, shift, person, other });
    }
  }
  return lines;
}

/* ----- The count (J5 3.2) ----- */

export interface BoardCount {
  projects: number;
  slots: number;
  /** filled is who stands on a needed place: more people than needed do not count twice. */
  count: SlotCount;
  clashes: number;
}

export function boardCount(board: Board): BoardCount {
  const counts = board.shifts.map(shiftCount);
  const sum = addCounts(counts);
  return {
    projects: board.projects.length,
    slots: board.shifts.reduce(
      (n, s) => n + s.needs.reduce((m, need) => m + need.count, 0),
      0,
    ),
    count: { ...sum, filled: sum.filled - sum.over },
    clashes: clashLines(board).length,
  };
}

/** Alle plekken zijn bezet en niemand staat dubbel. */
export function allFilled(c: BoardCount): boolean {
  return (
    c.slots > 0 &&
    c.count.open === 0 &&
    c.count.asked === 0 &&
    c.count.over === 0 &&
    c.clashes === 0
  );
}

/* ----- Wat open is (J5 3.3) ----- */

export type OpenLine =
  | {
      key: string;
      kind: "open" | "over";
      shift: BoardShift;
      roleId: string;
      count: number;
    }
  | ({ kind: "clash" } & ClashLine);

const kindOrder = { open: 0, clash: 1, over: 2 } as const;

/** Every open place, clash and overbooking of the week, on date: the moment of the shift, then the kind. */
export function openLines(board: Board): OpenLine[] {
  const lines: OpenLine[] = [];
  for (const shift of board.shifts) {
    for (const need of shift.needs) {
      const c = needCount(shift, need);
      if (c.open > 0)
        lines.push({
          key: `open:${shift.id}:${need.roleId}`,
          kind: "open",
          shift,
          roleId: need.roleId,
          count: c.open,
        });
      if (c.over > 0)
        lines.push({
          key: `over:${shift.id}:${need.roleId}`,
          kind: "over",
          shift,
          roleId: need.roleId,
          count: c.over,
        });
    }
  }
  for (const line of clashLines(board)) lines.push({ kind: "clash", ...line });
  return lines.sort(
    (a, b) =>
      a.shift.day.localeCompare(b.shift.day) ||
      a.shift.startsAt.localeCompare(b.shift.startsAt) ||
      kindOrder[a.kind] - kindOrder[b.kind] ||
      a.key.localeCompare(b.key),
  );
}

/* ----- Filters (J5 3.4) ----- */

export interface BoardFilter {
  search: string;
  project: string | null;
  /** The name of a role: a role of the same name on another project is the same role for the planner. */
  role: string | null;
  who: Who | null;
  onlyOpen: boolean;
  onlyClashes: boolean;
}

export const noFilter: BoardFilter = {
  search: "",
  project: null,
  role: null,
  who: null,
  onlyOpen: false,
  onlyClashes: false,
};

const lower = (s: string | null | undefined) =>
  (s ?? "").toLocaleLowerCase("nl");

/**
 * The shifts and the people the filters keep. A shift keeps only the needs and the people of the chosen role;
 * Alleen open plekken keeps the shifts with an open place, Alleen botsingen the people with a clash. Wie and the
 * name narrow the people. The count and Wat open is stay those of the whole week.
 */
export function filterShifts(
  board: Board,
  filter: BoardFilter,
  options: { people: boolean } = { people: true },
): BoardShift[] {
  const search = lower(filter.search).trim();
  const names = roleNames(board);
  const ofRole = (roleId: string) => names.get(roleId) === filter.role;
  const out: BoardShift[] = [];
  for (const shift of board.shifts) {
    if (filter.project && shift.projectId !== filter.project) continue;
    const needs = filter.role
      ? shift.needs.filter((n) => ofRole(n.roleId))
      : shift.needs;
    let people = filter.role
      ? shift.people.filter((p) => ofRole(p.roleId))
      : shift.people;
    if (filter.role && needs.length === 0 && people.length === 0) continue;
    const kept = { ...shift, needs, people };
    if (filter.onlyOpen && shiftCount(kept).open === 0) continue;
    if (options.people) {
      if (filter.who) people = people.filter((p) => whoOf(p) === filter.who);
      if (filter.onlyClashes)
        people = people.filter((p) => personClash(p) !== null);
      if (search) people = people.filter((p) => lower(p.name).includes(search));
    } else if (filter.onlyClashes && !people.some((p) => personClash(p))) {
      continue;
    }
    out.push({ ...kept, people });
  }
  return out;
}

/** Whether a filter narrows the shifts, so the own people without anything this week are left out. */
const narrowsShifts = (f: BoardFilter) =>
  f.project !== null || f.role !== null || f.onlyOpen || f.onlyClashes;

/* ----- Per persoon (J5 3.5) ----- */

export interface PersonEntry {
  shift: BoardShift;
  person: BoardPerson;
}

export interface PersonRow {
  key: string;
  name: string;
  who: Who;
  /** Per day the places of this person. */
  cells: Map<string, PersonEntry[]>;
}

export interface PersonGroup {
  who: Who;
  rows: PersonRow[];
}

const byName = (a: { name: string }, b: { name: string }) =>
  a.name.localeCompare(b.name, "nl");

/**
 * First the own people, also who stands nowhere this week, so the planner sees who can still. Then the zzp'ers and
 * the crew who stand on a shift this week. Within each group by name: the board ranks nobody (J5 3, J2 8). Crew
 * without a name yet (a place on Aangevraagd) has no row, as in Inhuur.
 */
export function personGroups(
  board: Board,
  filter: BoardFilter = noFilter,
): PersonGroup[] {
  const rows = new Map<string, PersonRow>();
  const search = lower(filter.search).trim();
  const showFree =
    !narrowsShifts(filter) && (filter.who === null || filter.who === "staff");
  if (showFree) {
    for (const m of board.members) {
      if (search && !lower(m.name).includes(search)) continue;
      rows.set(m.key, {
        key: m.key,
        name: m.name ?? "",
        who: "staff",
        cells: new Map(),
      });
    }
  }
  for (const shift of filterShifts(board, filter)) {
    for (const person of shift.people) {
      if (personState(person) === null) continue;
      if (person.kind === "crew" && person.name === null) continue;
      const row = rows.get(person.personKey) ?? {
        key: person.personKey,
        name: person.name ?? "",
        who: whoOf(person),
        cells: new Map<string, PersonEntry[]>(),
      };
      const cell = row.cells.get(shift.day) ?? [];
      cell.push({ shift, person });
      cell.sort((a, b) => a.shift.startsAt.localeCompare(b.shift.startsAt));
      row.cells.set(shift.day, cell);
      rows.set(person.personKey, row);
    }
  }
  const groups: PersonGroup[] = (["staff", "workers", "crew"] as const).map(
    (who) => ({
      who,
      rows: [...rows.values()].filter((r) => r.who === who).sort(byName),
    }),
  );
  return groups.filter((g) => g.rows.length > 0);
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
    // A filter on role, open places or clashes keeps only the projects it finds; a project without days stays
    // only without such a filter.
    if (narrowed && own.length === 0) continue;
    const cells = new Map<string, ProjectCell[]>();
    for (const shift of own) {
      const c = shiftCount(shift);
      const cell = cells.get(shift.day) ?? [];
      cell.push({
        shift,
        filled: c.filled - c.over,
        needed: shift.needs.reduce((n, need) => n + need.count, 0),
        open: c.open,
      });
      cells.set(shift.day, cell);
    }
    rows.push({ project, cells });
  }
  return rows;
}

/* ----- The rest ----- */

/** The roles of all projects of the week, by id, for the names and the filter. */
export function roleNames(board: Board): Map<string, string> {
  return new Map(
    board.projects.flatMap((p) => p.roles.map((r) => [r.id, r.name] as const)),
  );
}

/** The roles for the filter: one per name, as a planner thinks of a role across projects. */
export function roleChoices(board: Board): string[] {
  const seen = new Set<string>();
  for (const p of board.projects) for (const r of p.roles) seen.add(r.name);
  return [...seen].sort((a, b) => a.localeCompare(b, "nl"));
}

/** No projects in this week: nothing to show, not even a project without days. */
export function boardEmpty(board: Board): boolean {
  return board.shifts.length === 0 && board.projects.every((p) => p.hasShifts);
}
