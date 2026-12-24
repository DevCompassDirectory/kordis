// The month of the agenda (G1 3.2): whole weeks, Monday first, the items as bars over their days. Two items
// on one day stand under each other: that is no error, it can be a morning and an evening (G1 5).
import { formatShortDay, weekdayName } from "~/core/i18n/format";
import { cx } from "~/core/ui";
import { type AgendaItem, monthGrid, weekBars } from "~/modules/agenda/agenda";
import { weekdaysFromMonday } from "~/modules/agenda/calendar";
import { AgendaChip } from "~/modules/agenda/components/AgendaChip";

export interface MonthViewProps {
  month: string;
  items: AgendaItem[];
  today: string;
  linkJobs: boolean;
  onProject: (item: AgendaItem) => void;
}

export function MonthView({ month, items, today, linkJobs, onProject }: MonthViewProps) {
  return (
    <div data-agenda-view="month" className="overflow-hidden rounded-lg border border-border-subtle bg-surface-raised">
      <div aria-hidden="true" className="grid grid-cols-7 border-b border-border-subtle bg-surface-sunken">
        {weekdaysFromMonday.map((weekday) => (
          <div key={weekday} className="px-2 py-1.5 text-[12px] font-medium text-text-muted">
            {weekdayName(weekday, "short")}
          </div>
        ))}
      </div>
      {monthGrid(month).map((week) => {
        const bars = weekBars(items, week);
        return (
          <div key={week[0]} data-week={week[0]} className="relative grid min-h-24 grid-cols-7 content-start gap-y-1 border-b border-border-subtle pb-2 last:border-b-0">
            {/* The lines between the days, behind the bars. */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 grid grid-cols-7">
              {week.map((day, i) => (
                <div key={day} className={cx(i > 0 && "border-l border-border-subtle")} />
              ))}
            </div>
            {week.map((day, i) => (
              <div key={day} className="relative px-2 pt-1.5" style={{ gridColumnStart: i + 1, gridRow: 1 }}>
                <span
                  aria-label={formatShortDay(day)}
                  className={cx(
                    "inline-flex h-6 min-w-6 items-center justify-center rounded-full text-[12px] tabular-nums",
                    day === today ? "bg-interactive font-semibold text-on-interactive" : day.slice(0, 7) === month ? "text-text-primary" : "text-text-muted",
                  )}
                >
                  {Number(day.slice(8))}
                </span>
              </div>
            ))}
            {bars.map((bar) => (
              <div
                key={`${bar.item.key}-${week[0]}`}
                className={cx("relative min-w-0", !bar.before && "pl-1", !bar.after && "pr-1")}
                style={{ gridColumn: `${bar.start + 1} / span ${bar.span}`, gridRow: bar.lane + 2 }}
              >
                <AgendaChip item={bar.item} linkJobs={linkJobs} onProject={onProject} before={bar.before} after={bar.after} />
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}
