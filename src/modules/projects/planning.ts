// The planning of a project: its days, its shifts and who is needed (J1, DATABASE 15). Read with project_planning;
// changed only through the edge functions save-shift, copy-shifts and remove-shift (ARCHITECTUUR 3.94), which
// notify whoever stands on a shift. A shift has no price of its own (J1 8).
import { callWithSession } from "~/core/auth/session";
import type { FunctionResult } from "~/core/data/callFunction";
import { getSupabase } from "~/core/data/supabase";
import { addDays } from "~/core/i18n/format";
import {
  addCounts,
  type SlotCount,
  slotCount,
  slotState,
} from "~/core/status/slot";
import { shiftTimeOf } from "~/core/patterns";

export interface PlanningNeed {
  roleId: string;
  count: number;
  /** Gone since U.9 (0108): asked counts as information, not as a taken place. U.9e takes it out. */
  inquired?: number;
  /** How many zzp'ers and suppliers this place is asked from without a decision (U.9). */
  asked?: number;
  /** How many can: an open yes, or a name of a supplier not chosen yet (U.9). */
  yes?: number;
}

export interface PlanningPerson {
  id: string;
  kind: "employee" | "booking" | "crew";
  roleId: string;
  state: string | null;
  name: string | null;
  /** A zzp'er on a place who is not rond yet: he is confirmed once it is (P.24). */
  waitingDossier?: boolean;
  /** What he waits on since 0109 (R.1): his dossier locked, or the signature of both. */
  waiting?: "dossier" | "signature" | null;
}

export interface PlanningShift {
  id: string;
  day: string;
  name: string;
  startsAt: string;
  endsAt: string;
  needs: PlanningNeed[];
  people: PlanningPerson[];
}

export interface Planning {
  projectId: string;
  startsOn: string;
  endsOn: string;
  confirmedAt: string | null;
  /** Archived or without a running subscription: readable, not changeable. */
  open: boolean;
  changedSinceConfirm: boolean;
  shifts: PlanningShift[];
}

export async function fetchPlanning(
  projectId: string,
): Promise<Planning | null> {
  const client = getSupabase();
  if (!client) throw new Error("Supabase is not configured");
  const { data, error } = await client.rpc("project_planning", {
    p_project: projectId,
  });
  if (error) throw error;
  return (data as Planning | null) ?? null;
}

/** Every day of the period, from the first to the last. */
export function periodDays(startsOn: string, endsOn: string): string[] {
  const days: string[] = [];
  for (
    let day = startsOn;
    day <= endsOn && days.length < 400;
    day = addDays(day, 1)
  )
    days.push(day);
  return days;
}

/** The count of one shift: per role the need against who stands. */
export function shiftCount(shift: PlanningShift): SlotCount {
  return addCounts(
    shift.needs.map((need) =>
      slotCount(
        need.count,
        shift.people
          .filter((p) => p.roleId === need.roleId)
          .map((p) => slotState(p)),
        need.inquired,
      ),
    ),
  );
}

export interface PlanningTotals {
  days: number;
  shifts: number;
  slots: number;
  count: SlotCount;
}

/** The count of the tab and of the head (J1 3, E4 10). */
export function planningTotals(planning: Planning): PlanningTotals {
  return {
    days: new Set(planning.shifts.map((s) => s.day)).size,
    shifts: planning.shifts.length,
    slots: planning.shifts.reduce(
      (sum, s) => sum + s.needs.reduce((n, need) => n + need.count, 0),
      0,
    ),
    count: addCounts(planning.shifts.map(shiftCount)),
  };
}

/** A shift with the same name and times on a day, as shift_like of the database sees it (0123). */
export function shiftLike(
  shifts: PlanningShift[],
  day: string,
  want: { name: string; startsAt: string; endsAt: string },
  exceptId?: string,
): PlanningShift | undefined {
  const key = (name: string) => name.trim().replace(/\s+/g, " ").toLocaleLowerCase("nl");
  return shifts.find(
    (s) =>
      s.day === day &&
      s.id !== exceptId &&
      key(s.name) === key(want.name) &&
      shiftTimeOf(s.startsAt) === want.startsAt &&
      shiftTimeOf(s.endsAt) === want.endsAt,
  );
}

/** Per role: its places in the shifts and in how many shifts it stands. */
export function rolePlaces(planning: Planning): Map<string, { slots: number; shifts: number }> {
  const places = new Map<string, { slots: number; shifts: number }>();
  for (const need of planning.shifts.flatMap((s) => s.needs)) {
    const at = places.get(need.roleId) ?? { slots: 0, shifts: 0 };
    places.set(need.roleId, { slots: at.slots + need.count, shifts: at.shifts + 1 });
  }
  return places;
}

/** Who stands on a role of a shift, or is invited on it. */
export const roleHeld = (shift: PlanningShift, roleId: string): number =>
  shift.people.filter((p) => {
    const state = p.roleId === roleId ? slotState(p) : null;
    return state !== null && state !== "signed_off";
  }).length;

export type ShiftNeed = { roleId: string; count: number };

export interface ShiftInput {
  projectId: string;
  shiftId: string;
  day: string;
  name: string;
  startsAt: string;
  endsAt: string;
  needs: ShiftNeed[];
}

/** Changes a shift: its name, its times or who is needed. */
export function saveShift(input: ShiftInput): Promise<FunctionResult<{ shiftId: string; mailed: number }>> {
  return callWithSession("save-shift", { ...input, name: input.name.trim() });
}

/** The same shift with other numbers. */
export function saveNeeds(projectId: string, shift: PlanningShift, needs: ShiftNeed[]) {
  return saveShift({
    projectId,
    shiftId: shift.id,
    day: shift.day,
    name: shift.name,
    startsAt: shiftTimeOf(shift.startsAt),
    endsAt: shiftTimeOf(shift.endsAt),
    needs,
  });
}

/** One new shift on one or more days: on all of them, or on none. */
export function addShifts(
  input: Omit<ShiftInput, "shiftId" | "day"> & { days: string[] },
): Promise<FunctionResult<{ shiftIds: string[]; mailed: number }>> {
  return callWithSession("save-shift", { ...input, name: input.name.trim() });
}

export interface ShiftName {
  name: string;
  startsAt: string;
  endsAt: string;
}

/** What the company called its shifts before, the newest first, with their last times. */
export async function fetchShiftNames(orgId: string): Promise<ShiftName[]> {
  const client = getSupabase();
  if (!client) throw new Error("Supabase is not configured");
  const { data, error } = await client.rpc("recent_shift_names", { p_org: orgId });
  if (error) throw error;
  return (data as unknown as ShiftName[] | null) ?? [];
}

export function copyShifts(
  shiftIds: string[],
  days: string[],
): Promise<FunctionResult<{ made: number; mailed: number }>> {
  return callWithSession("copy-shifts", { shiftIds, days });
}

export function removeShift(
  shiftId: string,
): Promise<FunctionResult<{ mailed: number }>> {
  return callWithSession("remove-shift", { shiftId });
}
