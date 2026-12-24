// The month of Beschikbaarheid (F5): the weeks of a month, Monday first, and choosing a period by tapping
// the first and the last day (F5 4). Pure functions, so the page and its test share them.
import { addDays, dayOfWeek } from "~/core/i18n/format";

/** The month of a day: 2027-03-14 gives 2027-03. */
export const monthOf = (day: string) => day.slice(0, 7);

/** The first and the last day of a month. */
export function monthRange(month: string): { from: string; to: string } {
  const [year, m] = month.split("-").map(Number) as [number, number];
  const last = new Date(Date.UTC(year, m, 0)).getUTCDate();
  return { from: `${month}-01`, to: `${month}-${String(last).padStart(2, "0")}` };
}

/** The month before or after: 2027-12 plus one gives 2028-01. */
export function addMonths(month: string, months: number): string {
  const [year, m] = month.split("-").map(Number) as [number, number];
  const date = new Date(Date.UTC(year, m - 1 + months, 1));
  return date.toISOString().slice(0, 7);
}

/** The weeks of a month, Monday first. A day outside the month is null. */
export function monthWeeks(month: string): Array<Array<string | null>> {
  const { from, to } = monthRange(month);
  const lead = (dayOfWeek(from) + 6) % 7;
  const cells: Array<string | null> = Array.from({ length: lead }, () => null);
  for (let day = from; day <= to; day = addDays(day, 1)) cells.push(day);
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: Array<Array<string | null>> = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

/** Monday to Sunday, as PostgreSQL counts them: 1 to 6, then 0. */
export const weekdaysFromMonday = [1, 2, 3, 4, 5, 6, 0] as const;

export interface Selection {
  from: string;
  /** Null while the first day is chosen and the last not yet. */
  to: string | null;
}

/**
 * A tap on a day. The first tap chooses the first day, the second the last: before the first, they swap.
 * A tap after a whole period starts again.
 */
export function tapDay(selection: Selection | null, day: string): Selection {
  if (!selection || selection.to !== null) return { from: day, to: null };
  return day < selection.from ? { from: day, to: selection.from } : { from: selection.from, to: day };
}

/** Dragging from one day to another chooses the whole period between them. */
export function dragDays(from: string, over: string): Selection {
  return over < from ? { from: over, to: from } : { from, to: over };
}

export const inSelection = (selection: Selection | null, day: string) =>
  !!selection && (selection.to === null ? day === selection.from : day >= selection.from && day <= selection.to);
