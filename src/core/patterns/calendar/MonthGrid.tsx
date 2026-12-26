import type { ReactNode } from "react";
import { formatShortDay, weekdayName } from "~/core/i18n/format";
import { cx } from "~/core/ui";

/** Something that runs over one or more days of a week: a bar from column start, span days wide. */
export interface MonthGridBar {
  key: string;
  /** The column, 0 for Monday. */
  start: number;
  span: number;
  /** The row under the day numbers, 0 for the first. */
  lane: number;
  /** It began before this week, or goes on after it: no rounded edge on that side. */
  before?: boolean;
  after?: boolean;
  children: ReactNode;
}

export interface MonthGridProps {
  /** "YYYY-MM": the days of another month are muted. */
  month: string;
  /** Whole weeks, Monday first, each seven days "YYYY-MM-DD". */
  weeks: string[][];
  /** "YYYY-MM-DD": marked as a small purple block. */
  today: string;
  /** What runs over the days of a week. */
  bars: (week: string[]) => MonthGridBar[];
}

const weekdays = [1, 2, 3, 4, 5, 6, 0] as const;

/**
 * A month as a grid (KORDIS-DESIGN 11.10): Monday first, the weekend a little darker, today in purple, and
 * the bars of what runs over the days. It only lays out: what a bar says comes from the module.
 */
export function MonthGrid({ month, weeks, today, bars }: MonthGridProps) {
  return (
    <div
      data-month-grid=""
      className="overflow-hidden rounded-lg border border-border-subtle bg-surface-raised"
    >
      <div
        aria-hidden="true"
        className="grid grid-cols-7 border-b border-border-subtle bg-surface-sunken"
      >
        {weekdays.map((weekday) => (
          <div
            key={weekday}
            className="min-w-0 overflow-hidden px-2 py-1.5 text-[12px] font-medium whitespace-nowrap text-text-secondary"
          >
            {/* The same box as the day number under it, so the weekday and the number stand on one line. */}
            <span className="inline-flex min-w-6 justify-center px-1">
              {weekdayName(weekday, "short")}
            </span>
          </div>
        ))}
      </div>
      {weeks.map((week) => (
        <div
          key={week[0]}
          data-week={week[0]}
          className="relative grid min-h-24 grid-cols-7 content-start gap-y-1 border-b border-border-subtle pb-2 last:border-b-0"
        >
          {/* The lines between the days and the darker weekend, behind the bars. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 grid grid-cols-7"
          >
            {week.map((day, i) => (
              <div
                key={day}
                data-weekend={i >= 5 ? "" : undefined}
                className={cx(
                  i > 0 && "border-l border-border-subtle",
                  i >= 5 && "bg-surface-sunken",
                )}
              />
            ))}
          </div>
          {week.map((day, i) => (
            <div
              key={day}
              className="relative px-2 pt-1.5"
              style={{ gridColumnStart: i + 1, gridRow: 1 }}
            >
              <span
                aria-label={formatShortDay(day)}
                aria-current={day === today ? "date" : undefined}
                className={cx(
                  "inline-flex h-6 min-w-6 items-center justify-center rounded-[6px] px-1 text-[12px] tabular-nums",
                  day === today
                    ? "bg-interactive font-semibold text-on-interactive"
                    : day.slice(0, 7) === month
                      ? "text-text-primary"
                      : "text-text-muted",
                )}
              >
                {Number(day.slice(8))}
              </span>
            </div>
          ))}
          {bars(week).map((bar) => (
            <div
              key={bar.key}
              className={cx(
                "relative min-w-0",
                !bar.before && "pl-1",
                !bar.after && "pr-1",
              )}
              style={{
                gridColumn: `${bar.start + 1} / span ${bar.span}`,
                gridRow: bar.lane + 2,
              }}
            >
              {bar.children}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
