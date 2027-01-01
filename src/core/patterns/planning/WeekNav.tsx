// A week or a month to look at (COMPONENTS 4.19): Vorige, the period, Volgende and Deze week (O.58, proef
// planbord.html). It keeps nothing itself: the page holds the first day, in the address where it can (J5 3.1).
import "~/core/i18n/agenda";
import "~/core/i18n/planBoard";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { addDays, dayOfWeek, formatMonth, shortPeriod, today } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { Button, cx, focusRing } from "~/core/ui";

export interface WeekNavProps {
  /** The first day: the Monday of the week, or the first of the month. */
  from: string;
  unit: "week" | "month";
  /** The new first day: always a Monday, or the first of a month. */
  onChange: (from: string) => void;
}

/** The Monday of the week of a day. */
export function weekStart(day: string): string {
  return addDays(day, -((dayOfWeek(day) + 6) % 7));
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

/** The first of the month of a day. */
function monthStart(day: string): string {
  return `${day.slice(0, 7)}-01`;
}

/** The first of the month a number of months on. */
function addMonth(first: string, step: number): string {
  const [y, m] = first.split("-").map(Number) as [number, number];
  const d = new Date(Date.UTC(y, m - 1 + step, 1));
  return d.toISOString().slice(0, 10);
}

/** The first day of the unit that holds a day. */
export function unitStart(unit: WeekNavProps["unit"], day: string): string {
  return unit === "week" ? weekStart(day) : monthStart(day);
}

/** A small square step button, as the proef has it next to the period (btn sm). */
const stepButton = cx(
  focusRing,
  "flex size-8 flex-none items-center justify-center rounded-md border border-border-default bg-surface text-text-primary hover:border-border-strong hover:bg-surface-sunken",
);

/**
 * One row, as in the proef: Vorige, the period, Volgende and Deze week. It stands next to the title of the page;
 * on a phone it fills its own line, with the period in the middle.
 */
export function WeekNav({ from, unit, onChange }: WeekNavProps) {
  const text = useText();
  const week = unit === "week";
  const first = unitStart(unit, from);
  const step = (by: -1 | 1) =>
    onChange(week ? addDays(first, by * 7) : addMonth(first, by));
  const current = unitStart(unit, today());
  const last = week ? addDays(first, 6) : addDays(addMonth(first, 1), -1);
  return (
    <nav
      aria-label={text("planBoard.week.label")}
      data-week-nav={unit}
      className="flex items-center gap-2 max-sm:w-full"
    >
      <button
        type="button"
        className={stepButton}
        onClick={() => step(-1)}
        aria-label={text(week ? "planBoard.week.previous" : "agenda.previous")}
      >
        <ChevronLeft aria-hidden="true" className="size-4" />
      </button>
      <p
        aria-live="polite"
        data-week-title=""
        className="m-0 min-w-[10.5rem] text-center text-[15px] leading-6 font-semibold whitespace-nowrap tabular-nums first-letter:uppercase max-sm:min-w-0 max-sm:flex-1"
      >
        {week
          ? text("common.periodShort", shortPeriod(first, last, { weekday: false }))
          : formatMonth(first.slice(0, 7))}
      </p>
      <button
        type="button"
        className={stepButton}
        onClick={() => step(1)}
        aria-label={text(week ? "planBoard.week.next" : "agenda.next")}
      >
        <ChevronRight aria-hidden="true" className="size-4" />
      </button>
      <Button
        variant="secondary"
        size="sm"
        disabled={first === current}
        onClick={() => onChange(current)}
      >
        {text(week ? "planBoard.week.current" : "agenda.today")}
      </Button>
    </nav>
  );
}
