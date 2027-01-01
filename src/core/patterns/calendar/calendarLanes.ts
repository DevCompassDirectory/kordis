// The weeks of a month and the lanes of the bars in a week (O.56, proef cal.js). Pure: no React, no texts.
import { addDays, dayOfWeek } from "~/core/i18n/format";

/** Something that runs from one day to another, both "YYYY-MM-DD" and both included. */
export interface CalendarSpan {
  key: string;
  from: string;
  to: string;
}

/** A bar in one week: from column start to column end (0 is Monday, both included), in a lane. */
export interface LaneBar<T extends CalendarSpan> {
  event: T;
  start: number;
  end: number;
  lane: number;
  /** It began in the week before: the left edge is dashed. */
  cont: boolean;
  /** It goes on in the week after: the right side is square. */
  goes: boolean;
}

export interface WeekLanes<T extends CalendarSpan> {
  /** The bars in the first lanes, the ones that are drawn. */
  bars: LaneBar<T>[];
  /** Per day of the week, how many bars did not fit: "+N meer". */
  more: number[];
}

/** At most this many lanes of bars in a week; the rest is counted per day. */
export const MAX_LANES = 3;

/** The Monday of the week of a day. */
function monday(day: string): string {
  return addDays(day, -((dayOfWeek(day) + 6) % 7));
}

/** Whole weeks, Monday first, that cover a month "YYYY-MM": each seven days "YYYY-MM-DD". */
export function calendarWeeks(month: string): string[][] {
  const first = `${month}-01`;
  const last = addDays(addDays(first, 31).slice(0, 7) + "-01", -1);
  const weeks: string[][] = [];
  for (let start = monday(first); start <= last; start = addDays(start, 7)) {
    weeks.push(Array.from({ length: 7 }, (_, i) => addDays(start, i)));
  }
  return weeks;
}

/** First who begins first, then who runs longest: so a long bar keeps the top lane. */
export function byStart<T extends CalendarSpan>(a: T, b: T): number {
  if (a.from !== b.from) return a.from < b.from ? -1 : 1;
  const endA = a.to < a.from ? a.from : a.to;
  const endB = b.to < b.from ? b.from : b.to;
  if (endA !== endB) return endA > endB ? -1 : 1;
  return a.key < b.key ? -1 : a.key > b.key ? 1 : 0;
}

/**
 * The bars of one week in lanes that never overlap: sorted by start and then by length, each in the first lane
 * where it fits. Only the first maxLanes lanes are drawn; what falls below is counted per day it covers.
 */
export function weekLanes<T extends CalendarSpan>(
  events: readonly T[],
  week: readonly string[],
  maxLanes: number = MAX_LANES,
): WeekLanes<T> {
  const first = week[0]!;
  const last = week[week.length - 1]!;
  const inWeek = events
    .filter((event) => {
      const to = event.to < event.from ? event.from : event.to;
      return to >= first && event.from <= last;
    })
    .sort(byStart);
  const lanes: Array<Array<[number, number]>> = [];
  const bars: LaneBar<T>[] = [];
  const more = week.map(() => 0);
  for (const event of inWeek) {
    const to = event.to < event.from ? event.from : event.to;
    const start = event.from < first ? 0 : week.indexOf(event.from);
    const end = to > last ? week.length - 1 : week.indexOf(to);
    let lane = lanes.findIndex((taken) => taken.every(([a, b]) => end < a || start > b));
    if (lane < 0) {
      lane = lanes.length;
      lanes.push([]);
    }
    lanes[lane]!.push([start, end]);
    if (lane < maxLanes) {
      bars.push({ event, start, end, lane, cont: event.from < first, goes: to > last });
    } else {
      for (let day = start; day <= end; day++) more[day]!++;
    }
  }
  return { bars, more };
}

/** The events that touch one day, in the same order as the lanes. */
export function eventsOnDay<T extends CalendarSpan>(events: readonly T[], day: string): T[] {
  return events
    .filter((event) => event.from <= day && (event.to < event.from ? event.from : event.to) >= day)
    .sort(byStart);
}
