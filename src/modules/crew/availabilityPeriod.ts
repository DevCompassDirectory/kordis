// The period of Beschikbaarheid (J15 3): a week from Monday (the default) or a month from its first day, moved with
// Vorige, Volgende and Vandaag. From a request (J12) the period starts on its first day: a week when it has at most
// seven days, else a month, so every day of the request is in view. Days are days, without time zones.
import { addDays, dayOfWeek, today } from "~/core/i18n/format";
import { availabilityMaxDays } from "./crewMembers";

export type PeriodView = "week" | "month";

export interface Period {
  view: PeriodView;
  /** The first day shown. */
  start: string;
}

const DAY = /^(\d{4})-(\d{2})-(\d{2})$/;

function addMonths(day: string, months: number): string {
  const [, y, m, d] = DAY.exec(day)!.map(Number) as [number, number, number, number];
  const target = new Date(Date.UTC(y, m - 1 + months, 1));
  const last = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  target.setUTCDate(Math.min(d, last));
  return target.toISOString().slice(0, 10);
}

/** The week (from Monday) or the month (from the first) around a day, today when there is none. */
export function periodOf(view: PeriodView, anchor: string | null, now: string = today()): Period {
  const day = anchor ?? now;
  if (view === "week") return { view, start: addDays(day, -((dayOfWeek(day) + 6) % 7)) };
  return { view, start: `${day.slice(0, 8)}01` };
}

/** Every day of a period: seven for a week, up to the day before the same day next month for a month. */
export function periodDays(p: Period): string[] {
  const end = p.view === "week" ? addDays(p.start, 6) : addDays(addMonths(p.start, 1), -1);
  const days: string[] = [];
  for (let d = p.start; d <= end && days.length < availabilityMaxDays; d = addDays(d, 1)) days.push(d);
  return days;
}

/** Vorige and Volgende: a week or a month on. */
export function movePeriod(p: Period, step: -1 | 1): Period {
  return { view: p.view, start: p.view === "week" ? addDays(p.start, 7 * step) : addMonths(p.start, step) };
}

/** ?van=&tot= from a request: the days to open on, or null when they are not two days in order. */
export function periodFromRequest(from: string | null, to: string | null): { period: Period; from: string; to: string } | null {
  if (!from || !to || !DAY.test(from) || !DAY.test(to) || to < from) return null;
  const length = (Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000 + 1;
  return { period: { view: length <= 7 ? "week" : "month", start: from }, from, to };
}
