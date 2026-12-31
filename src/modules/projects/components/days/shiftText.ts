// How a day and the times of a shift read in Opzet.
import { dayOfWeek, formatShortDay, weekdayName } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { shiftTimeOf } from "~/core/patterns";
import type { PlanningShift } from "~/modules/projects/planning";
import { endsNextDay } from "~/modules/projects/shiftSchema";

/** vrijdag 15 januari: the weekday and the day in full, without the year. */
export function longDay(day: string): string {
  const [year, month, date] = day.split("-").map(Number) as [number, number, number];
  const name = new Intl.DateTimeFormat("nl-NL", { month: "long", timeZone: "UTC" }).format(new Date(Date.UTC(year, month - 1, date)));
  return `${weekdayName(dayOfWeek(day))} ${date} ${name}`;
}

export const shortDay = formatShortDay;

/** 08:00 tot 17:00, or with de volgende dag past midnight. */
export function useTimes() {
  const text = useText();
  return (start: string, end: string) => text(endsNextDay(start, end) ? "days.shift.times.nextDay" : "days.shift.times", { start, end });
}

export function useShiftTimes() {
  const times = useTimes();
  return (shift: PlanningShift) => times(shiftTimeOf(shift.startsAt), shiftTimeOf(shift.endsAt));
}
