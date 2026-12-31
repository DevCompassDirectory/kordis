// Moving and dropping (O.47b, ARCHITECTUUR 3.185): what a change is, whom it touches (change_impact) and sending it
// (change-schedule, all of it or nothing). The period follows here; the database checks it again.
import { callWithSession } from "~/core/auth/session";
import type { FunctionResult } from "~/core/data/callFunction";
import { getSupabase } from "~/core/data/supabase";
import { addDays } from "~/core/i18n/format";
import type { Planning } from "~/modules/projects/planning";

export interface ShiftMove {
  shiftId: string;
  day: string;
  /** Left out: it stays as it was. */
  name?: string;
  startsAt?: string;
  endsAt?: string;
}

export interface Period {
  startsOn: string;
  endsOn: string;
}

/** Shifts that move, or shifts that drop, and the period after it. */
export interface ScheduleChange extends Period {
  moves: ShiftMove[];
  drops: string[];
}

export type ImpactGroup = "worker" | "invited" | "crew" | "staff" | "yes" | "no" | "open";

export interface ImpactPerson {
  group: ImpactGroup;
  id: string;
  name: string | null;
  /** No shift is left: the whole job drops. */
  last: boolean;
  /** A signed confirmation names the old days. */
  signed: boolean;
  bookingId: string | null;
}

const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 864e5);

/** The whole project to another first day. A shift that began stays, and the period keeps its day. */
export function projectMoved(plan: Planning, to: string, now: Date = new Date()): ScheduleChange {
  const by = daysBetween(plan.startsOn, to);
  const begun = plan.shifts.filter((s) => Date.parse(s.startsAt) <= now.getTime()).map((s) => s.day);
  const last = addDays(plan.endsOn, by);
  return {
    moves: plan.shifts.filter((s) => Date.parse(s.startsAt) > now.getTime()).map((s) => ({ shiftId: s.id, day: addDays(s.day, by) })),
    drops: [],
    startsOn: [to, ...begun].sort()[0]!,
    endsOn: [last, ...begun].sort().at(-1)!,
  };
}

/** A day with its shifts to another day: outside the period stretches it, and an edge that empties falls off. */
export function dayMoved(plan: Planning, day: string, to: string): ScheduleChange {
  const from = to < plan.startsOn ? to : plan.startsOn;
  const until = to > plan.endsOn ? to : plan.endsOn;
  return {
    moves: plan.shifts.filter((s) => s.day === day).map((s) => ({ shiftId: s.id, day: to })),
    drops: [],
    startsOn: day === from ? addDays(from, 1) : from,
    endsOn: day === until ? addDays(until, -1) : until,
  };
}

/** A day drops: the first or the last makes the project shorter, one in the middle stays, empty. */
export function dayDropped(plan: Planning, day: string): ScheduleChange {
  return {
    moves: [],
    drops: plan.shifts.filter((s) => s.day === day).map((s) => s.id),
    startsOn: day === plan.startsOn ? addDays(day, 1) : plan.startsOn,
    endsOn: day === plan.endsOn ? addDays(day, -1) : plan.endsOn,
  };
}

export async function fetchImpact(projectId: string, change: ScheduleChange): Promise<ImpactPerson[]> {
  const drop = change.drops.length > 0;
  const shifts = drop ? change.drops : change.moves.map((m) => m.shiftId);
  if (shifts.length === 0) return [];
  const client = getSupabase();
  if (!client) throw new Error("Supabase is not configured");
  const { data, error } = await client.rpc("change_impact", { p_project: projectId, p_shifts: shifts, p_drop: drop });
  if (error) throw error;
  return (data as unknown as ImpactPerson[] | null) ?? [];
}

/** cancel: the jobs that were shown as Hele klus vervalt. */
export function changeSchedule(
  projectId: string,
  change: ScheduleChange,
  cancel: string[] = [],
  note = "",
): Promise<FunctionResult<Record<string, never>>> {
  return callWithSession("change-schedule", { projectId, ...change, cancel, note });
}
