// A week or a month to look at (COMPONENTS 4.19): Vorige, Volgende, Deze week, and a date to jump to. It keeps
// nothing itself: the page holds the first day, in the address where it can (J5 3.1). On J5, J15 and G1.
import "~/core/i18n/agenda";
import "~/core/i18n/planBoard";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { addDays, dayOfWeek, formatMonth, today } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { Button, cx, DateInput, focusRing } from "~/core/ui";
import { Period } from "~/core/patterns/status/PersonStepRow";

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

/** As high as a field (h-10), so the row has one height with the date (rule 12). */
const stepButton = cx(
  focusRing,
  "flex size-10 flex-none items-center justify-center rounded-md border border-border-default bg-surface text-text-primary hover:border-border-strong hover:bg-surface-sunken",
);

/**
 * One row: the steps and the period on the left, the date to jump to on the right. On a phone the period gets a
 * line of its own, so it never squeezes the buttons, and the date fills the last line.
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
      className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3"
    >
      <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2">
        <div className="flex flex-none items-center gap-1.5">
          <button
            type="button"
            className={stepButton}
            onClick={() => step(-1)}
            aria-label={text(
              week ? "planBoard.week.previous" : "agenda.previous",
            )}
          >
            <ChevronLeft aria-hidden="true" className="size-4" />
          </button>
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
            size="lg"
            disabled={first === current}
            onClick={() => onChange(current)}
          >
            {text(week ? "planBoard.week.current" : "agenda.today")}
          </Button>
        </div>
        <p
          aria-live="polite"
          data-week-title=""
          className="m-0 flex min-w-0 flex-wrap items-baseline gap-x-2 max-sm:basis-full"
        >
          <span className="text-[15px] leading-6 font-semibold first-letter:uppercase">
            {week
              ? text("planBoard.week.title", { number: weekNumber(first) })
              : formatMonth(first.slice(0, 7))}
          </span>
          <span className="text-[13px] leading-5 text-text-secondary tabular-nums">
            <Period days={{ from: first, to: last }} />
          </span>
        </p>
      </div>
      {/* Picking a day jumps to its week; the label and the hint are there for a screen reader, the field says
          what it is by its calendar icon. */}
      <label className="flex w-full flex-none sm:w-[11rem]">
        <span className="sr-only">
          {text("planBoard.week.pick")}. {text("planBoard.week.pick.hint")}
        </span>
        <DateInput
          name="week-pick"
          value={first}
          onChange={(day) => {
            if (day) onChange(unitStart(unit, day));
          }}
        />
      </label>
    </nav>
  );
}
