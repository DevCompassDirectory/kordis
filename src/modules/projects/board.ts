// The board of Inplannen (O.50, proef bedrijf/project-inplannen.html): per shift and role the places, who stands on
// them, firm or provisional, and who may come on an open place. A place takes only someone who said yes on that
// shift and role, or one of your own people (ARCHITECTUUR 3.196). Someone stands on a shift once. Pure functions:
// the page and its parts read from here, so the count of the bar, the head of Plekken and Wie kan agree.
import { type CanEntry, type CanYes, personKey } from "~/modules/asks";
import type { Planning, PlanningShift } from "~/modules/projects/planning";
import { personSlot, type TeamPerson, teamPeople } from "~/modules/projects/team";

/** Who stands on a place: filled, or asked and not answered yet (an old invitation). Afgemeld is an open place. */
export function holdsPlace(p: TeamPerson): boolean {
  const s = personSlot(p);
  return s !== null && s !== "signed_off" && s !== "open" && s !== "inquired";
}

/**
 * Vast: the planner made the place firm (confirm_planning, 0134). A yes or an accepted job is not vast: the planner
 * has the last word (3.197, 01-01, Pascal).
 */
export const isFirm = (p: TeamPerson) => p.confirmedAt != null;

/** Vast maken kan bij wie op de plek staat en geantwoord heeft: not Uitgenodigd, Aangevraagd or Afgemeld. */
export function canFirm(p: TeamPerson): boolean {
  const s = personSlot(p);
  return !isFirm(p) && holdsPlace(p) && s !== "invited" && s !== "requested";
}

/** Twee keer ingepland: on this time he also stands somewhere else (ARCHITECTUUR 3.147). */
export const isTwice = (p: TeamPerson) => p.clash !== null;

export interface BoardPlace {
  shift: PlanningShift;
  roleId: string;
  need: number;
  people: TeamPerson[];
  open: number;
  over: number;
}

/** Per shift and role, in the order of the shifts. */
export function boardPlaces(plan: Planning): BoardPlace[] {
  const out: BoardPlace[] = [];
  const shifts = [...plan.shifts].sort((a, b) => (a.startsAt < b.startsAt ? -1 : a.startsAt > b.startsAt ? 1 : 0));
  for (const shift of shifts)
    for (const need of shift.needs) {
      const people = teamPeople(shift).filter((p) => p.roleId === need.roleId && holdsPlace(p));
      out.push({
        shift,
        roleId: need.roleId,
        need: need.count,
        people,
        open: Math.max(0, need.count - people.length),
        over: Math.max(0, people.length - need.count),
      });
    }
  return out;
}

export interface BoardTally {
  total: number;
  filled: number;
  firm: number;
  tentative: number;
  open: number;
}

/** The count of the head of Plekken and of the bar: places, not people. A place over the need counts once. */
export function boardTally(places: BoardPlace[]): BoardTally {
  let total = 0;
  let filled = 0;
  let firm = 0;
  for (const p of places) {
    total += p.need;
    const on = p.people.slice(0, p.need);
    filled += on.length;
    firm += on.filter(isFirm).length;
  }
  return { total, filled, firm, tentative: filled - firm, open: total - filled };
}

/** One person on the board: a yes is known by its connection, a name of a supplier by supplier and name. */
export interface BoardPerson {
  key: string;
  name: string;
  /** The supplier whose crew he is; null for a zzp'er who answered himself. */
  supplier: string | null;
  /** His live answers: the shifts he can still be put on. */
  entries: CanEntry[];
  /** The places he stands on now, with their shift. */
  places: Array<{ assignment: TeamPerson; shiftId: string }>;
}

// shortcut: a place does not carry the connection of the zzp'er, so his places are found by his name. Two people
// with the same name on one project would count together in Op N; the plekken themselves stay right.
const placeName = (p: TeamPerson) => (p.name ?? "").trim().toLocaleLowerCase("nl");

/** Wie kan: everyone with a live yes or a name of a supplier, with the places he stands on. */
export function boardPeople(entries: CanEntry[], plan: Planning): BoardPerson[] {
  const placed = plan.shifts.flatMap((s) =>
    teamPeople(s)
      .filter((p) => p.kind !== "employee" && holdsPlace(p))
      .map((assignment) => ({ assignment, shiftId: s.id })),
  );
  const per = new Map<string, BoardPerson>();
  for (const e of entries) {
    if (e.lapsed) continue;
    const key = personKey(e);
    const seen = per.get(key);
    if (seen) seen.entries.push(e);
    else per.set(key, { key, name: e.name, supplier: e.kind === "crew" ? e.supplierName : null, entries: [e], places: [] });
  }
  for (const person of per.values()) {
    const name = person.name.trim().toLocaleLowerCase("nl");
    person.places = placed.filter((p) => placeName(p.assignment) === name);
  }
  return [...per.values()].sort((a, b) => a.name.localeCompare(b.name, "nl"));
}

/** Who said yes on this shift and role and does not stand on the shift yet: the list of an open place. */
export function pickable(people: BoardPerson[], shiftId: string, roleId: string): Array<{ person: BoardPerson; entry: CanEntry }> {
  const out: Array<{ person: BoardPerson; entry: CanEntry }> = [];
  for (const person of people) {
    if (person.places.some((p) => p.shiftId === shiftId)) continue;
    const entry = person.entries.find((e) => e.shiftId === shiftId && e.roleId === roleId);
    if (entry) out.push({ person, entry });
  }
  return out;
}

/** Why someone may not come on a place: no yes on it, or he stands on that shift already. */
export function whyNot(person: BoardPerson, shiftId: string, roleId: string, fromShiftId?: string): "ok" | "no" | "twice" {
  if (!person.entries.some((e) => e.shiftId === shiftId && e.roleId === roleId)) return "no";
  if (shiftId !== fromShiftId && person.places.some((p) => p.shiftId === shiftId)) return "twice";
  return "ok";
}

/**
 * The first day one of his yeses lapses, over his live answers on shifts he does not stand on yet (a yes on a shift
 * he stands on no longer lapses). A name of a supplier does not lapse.
 */
export function yesUntil(person: BoardPerson): string | null {
  const days = person.entries
    .filter((e): e is CanYes => e.kind === "yes" && !e.placed && !person.places.some((p) => p.shiftId === e.shiftId))
    .map((e) => e.validUntil);
  return days.length ? days.sort()[0]! : null;
}

/** Wie ja zei en nergens staat: the line at the top. */
export function freePeople(people: BoardPerson[]): BoardPerson[] {
  return people.filter((p) => p.places.length === 0);
}

/**
 * A name put on a place stands there at once, until the planning shows one more person on it than before (then he
 * is there for real, and never twice), or until the planning it was saved into is drawn without him.
 */
export function pendingShown(p: { before: number; savedAt?: number }, onPlace: number, shownAt: number): boolean {
  return onPlace <= p.before && (p.savedAt === undefined || p.savedAt > shownAt);
}
