// The agenda (G1, step 3.2, ARCHITECTUUR 3.83 and 3.206). There is no table for it: agenda_items reads the jobs,
// the projects with their places, the own blocks and what someone holds for an inquiry, so the agenda can never get
// out of step with the jobs and the shifts. Here: fetching, turning it into items, and the period of each view.
// Pure functions, so the page and its test share them. Laying bars over the days is MonthCalendar's (O.56).
import { callWithSession } from "~/core/auth/session";
import { getSupabase } from "~/core/data/supabase";
import {
  addDays,
  dayOfWeek,
  formatMonth,
  shortPeriod,
} from "~/core/i18n/format";
import type { TextFunction } from "~/core/i18n/useText";
import { calendarWeeks } from "~/core/patterns";
import { addMonths, monthOf, monthRange } from "~/modules/agenda/calendar";

export type AgendaViewer = "worker" | "manager" | "project_lead" | "member";

export interface AgendaJob {
  id: string;
  projectName: string;
  orgName: string;
  startsOn: string;
  endsOn: string;
  /** Sent and waiting for his answer: shown dotted. */
  pending: boolean;
}

export interface AgendaHeld {
  orgName: string;
  until: string;
  /** The days he holds, in order. With "partly" they need not follow each other. */
  days: string[];
}

export interface AgendaBlock {
  startsOn: string;
  endsOn: string;
}

/**
 * Someone on a place of a project (0146): an own employee (the project lead first), a zzp'er, or one row per
 * supplier with how many of his chosen crew stand on it. The order is the database's.
 */
export interface AgendaPerson {
  key: string;
  kind: "employee" | "booking" | "crew";
  name: string | null;
  /** An own employee who leads this project. */
  lead: boolean;
  supplierId?: string;
  supplierName?: string;
  /** The supplier stands on a place himself: he is one of count. */
  supplierSelf?: boolean;
  /** Crew: the chosen people of this supplier on the project. */
  count?: number;
}

export interface AgendaProject {
  id: string;
  name: string;
  startsOn: string;
  endsOn: string;
  /** The stand (projectStand): Vast with both, Optie or Voorlopig otherwise. */
  clientConfirmedAt: string | null;
  planningConfirmedAt: string | null;
  /** The places of the whole project, counted as Projecten counts them: needed, filled and open. */
  needed: number;
  filled: number;
  open: number;
  /** Different people on a place. */
  peopleCount: number;
  /** He may plan this project in Inplannen: the link to the open places. */
  canPlan: boolean;
  people: AgendaPerson[];
}

export interface Agenda {
  viewer: AgendaViewer;
  jobs: AgendaJob[];
  held: AgendaHeld[];
  blocks: AgendaBlock[];
  projects: AgendaProject[];
}

export async function fetchAgenda(
  orgId: string,
  from: string,
  to: string,
): Promise<Agenda> {
  const client = getSupabase();
  if (!client) throw new Error("Supabase is not configured");
  const { data, error } = await client.rpc("agenda_items", {
    p_org: orgId,
    from_day: from,
    to_day: to,
  });
  if (error) throw error;
  if (!data) throw new Error("No agenda for this company");
  return data as unknown as Agenda;
}

/** One own shift (P.10), from my_shifts: an employee, a zzp'er or a crewlid. */
export interface AgendaShift {
  id: string;
  kind: "employee" | "booking" | "crew";
  shiftId: string;
  shiftName: string;
  day: string;
  startsAt: string;
  endsAt: string;
  state: string;
  confirmed: boolean;
  projectId: string;
  projectName: string;
  orgName: string;
  bookingId: string | null;
  roleName: string;
}

export async function fetchMyShifts(
  from: string,
  to: string,
): Promise<AgendaShift[]> {
  const client = getSupabase();
  if (!client) throw new Error("Supabase is not configured");
  const { data, error } = await client.rpc("my_shifts", {
    p_from: from,
    p_to: to,
  });
  if (error) throw error;
  return Array.isArray(data) ? (data as unknown as AgendaShift[]) : [];
}

/** The shifts he holds: what he can sign off, as long as it has not begun. */
export const holdsShift = (s: AgendaShift) =>
  ["accepted", "awaiting_times", "employee", "crew", "crew_change"].includes(
    s.state,
  );

/** Afmelden from the agenda (G1), through answer-shifts: without a reason; a zzp'er may propose someone (0109). */
export function signOffShift(
  assignmentId: string,
  proposal?: { name: string; email: string },
) {
  return callWithSession<Record<string, never>>("answer-shifts", {
    action: "signOff",
    assignmentIds: [assignmentId],
    ...(proposal ? { proposal } : {}),
  });
}

/** Why the database refused a proposal (0109): himself, or someone already on that shift. */
export function signOffRefusal(result: {
  ok: boolean;
  error?: { code: string; reason?: string };
}): "self" | "taken" | null {
  if (result.ok || result.error?.code !== "invalid_input") return null;
  return result.error.reason === "self" || result.error.reason === "taken"
    ? result.error.reason
    : null;
}

export type Show = "jobs" | "projects" | "both";
export type ItemKind =
  "job" | "pending" | "held" | "blocked" | "project" | "shift";

export interface AgendaItem {
  key: string;
  kind: ItemKind;
  startsOn: string;
  endsOn: string;
  /** The job or the project, for the link. */
  id?: string;
  projectName?: string;
  orgName?: string;
  until?: string;
  /** For a project: the project itself. */
  project?: AgendaProject;
  /** For a shift: the shift itself. */
  shift?: AgendaShift;
}

/** Days that follow each other, as periods: 3, 4 and 6 March give 3 to 4 and 6 to 6. */
export function runs(days: string[]): Array<{ from: string; to: string }> {
  const sorted = [...days].sort();
  const result: Array<{ from: string; to: string }> = [];
  for (const day of sorted) {
    const last = result[result.length - 1];
    if (last && addDays(last.to, 1) === day) last.to = day;
    else if (!last || last.to !== day) result.push({ from: day, to: day });
  }
  return result;
}

/**
 * Everything the agenda shows, in order of the first day. A sole trader who hires chooses: his jobs (with
 * what he holds and his blocks), his projects, or both (G1 5).
 */
export function agendaItems(
  agenda: Agenda,
  show: Show = "both",
  shifts: AgendaShift[] = [],
): AgendaItem[] {
  const items: AgendaItem[] = [];
  if (show !== "projects") {
    // A job with shifts is its shifts, each on its day with its times (P.10).
    const withShifts = new Set(shifts.map((s) => s.bookingId).filter(Boolean));
    for (const s of shifts)
      if (
        s.state !== "signed_off" &&
        s.state !== "removed" &&
        s.state !== "invited"
      )
        items.push({
          key: `shift-${s.id}`,
          kind: "shift",
          startsOn: s.day,
          endsOn: s.day,
          id: s.bookingId ?? undefined,
          projectName: s.projectName,
          orgName: s.orgName,
          shift: s,
        });
    for (const job of agenda.jobs.filter((j) => !withShifts.has(j.id)))
      items.push({
        key: `job-${job.id}`,
        kind: job.pending ? "pending" : "job",
        startsOn: job.startsOn,
        endsOn: job.endsOn,
        id: job.id,
        projectName: job.projectName,
        orgName: job.orgName,
      });
    agenda.held.forEach((hold, index) => {
      for (const run of runs(hold.days))
        items.push({
          key: `held-${index}-${run.from}`,
          kind: "held",
          startsOn: run.from,
          endsOn: run.to,
          orgName: hold.orgName,
          until: hold.until,
        });
    });
    agenda.blocks.forEach((block, index) =>
      items.push({
        key: `block-${index}-${block.startsOn}`,
        kind: "blocked",
        startsOn: block.startsOn,
        endsOn: block.endsOn,
      }),
    );
  }
  if (show !== "jobs") {
    for (const project of agenda.projects)
      items.push({
        key: `project-${project.id}`,
        kind: "project",
        startsOn: project.startsOn,
        endsOn: project.endsOn,
        id: project.id,
        projectName: project.name,
        project,
      });
  }
  return items.sort(
    (a, b) =>
      a.startsOn.localeCompare(b.startsOn) ||
      b.endsOn.localeCompare(a.endsOn) ||
      a.key.localeCompare(b.key),
  );
}

/** The Monday of the week of a day. */
export function weekStart(day: string): string {
  return addDays(day, -((dayOfWeek(day) + 6) % 7));
}

/** The seven days of the week of a day, Monday first. */
export function weekOf(day: string): string[] {
  const monday = weekStart(day);
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}

/** The number of the week, as the calendar in the Netherlands counts it (ISO 8601). */
export function weekNumber(day: string): number {
  const [year, month, date] = day.split("-").map(Number) as [
    number,
    number,
    number,
  ];
  const d = new Date(Date.UTC(year, month - 1, date));
  // The Thursday of this week decides the year the week belongs to.
  d.setUTCDate(d.getUTCDate() + 3 - ((d.getUTCDay() + 6) % 7));
  const firstThursday = new Date(Date.UTC(d.getUTCFullYear(), 0, 4));
  firstThursday.setUTCDate(
    firstThursday.getUTCDate() + 3 - ((firstThursday.getUTCDay() + 6) % 7),
  );
  return (
    1 + Math.round((d.getTime() - firstThursday.getTime()) / (7 * 86_400_000))
  );
}

export type View = "month" | "week" | "list";
export const views: View[] = ["month", "week", "list"];

/** The list of a sole trader and an employee shows four weeks from the Monday of the day you look from. */
export const listWeeks = 4;

/**
 * The days a view shows around a day. The month is its whole weeks, the week seven days. The list is a month for
 * whoever runs projects (O.57), four weeks for the others (until O.73).
 */
export function periodOf(
  view: View,
  anchor: string,
  monthList = false,
): { from: string; to: string } {
  if (view === "month") {
    const weeks = calendarWeeks(monthOf(anchor));
    return { from: weeks[0]![0]!, to: weeks[weeks.length - 1]![6]! };
  }
  if (view === "list" && monthList) return monthRange(monthOf(anchor));
  const from = weekStart(anchor);
  return { from, to: addDays(from, view === "week" ? 6 : listWeeks * 7 - 1) };
}

/** Vorige and Volgende: a month, a week, or the month or the four weeks of the list. */
export function stepAnchor(
  view: View,
  anchor: string,
  step: -1 | 1,
  monthList = false,
): string {
  if (view === "month" || (view === "list" && monthList))
    return `${addMonths(monthOf(anchor), step)}-01`;
  return addDays(
    weekStart(anchor),
    step * (view === "week" ? 7 : listWeeks * 7),
  );
}

/** The period in the head (O.57): januari 2027, or 11 tot 17 jan 2027, or 28 dec 2026 tot 3 jan 2027. */
export function periodTitle(
  text: TextFunction,
  view: View,
  anchor: string,
  monthList = false,
): string {
  if (view === "month" || (view === "list" && monthList))
    return formatMonth(monthOf(anchor));
  const { from, to } = periodOf(view, anchor, monthList);
  return text("common.periodShort", shortPeriod(from, to, { weekday: false }));
}
