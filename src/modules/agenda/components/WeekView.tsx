// The week of the agenda (G1 3.1): seven days, Monday first, each with what is on it. In the core these
// are days; times come with the shifts of Planning (G1 8). It looks like the month (KORDIS-DESIGN 11.10):
// a strip with the days on top, the weekend a little darker, today as a purple block. On a phone each day
// is a line, with the date on the left and what is on it on the right, so an empty day takes one line.
import { dayOfWeek, formatShortDay, weekdayName } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { cx } from "~/core/ui";
import { type AgendaItem, onDay, weekOf } from "~/modules/agenda/agenda";
import { AgendaChip } from "~/modules/agenda/components/AgendaChip";

export interface WeekViewProps {
  anchor: string;
  items: AgendaItem[];
  today: string;
  linkJobs: boolean;
  onProject: (item: AgendaItem) => void;
  /** Nothing in this week: the line stands in the week itself (G1 5). */
  empty?: string;
}

/** The number of the day in the same box as in the month: today is the purple block. */
function DayNumber({ day, today }: { day: string; today: string }) {
  return (
    <span
      aria-current={day === today ? "date" : undefined}
      className={cx(
        "inline-flex h-6 min-w-6 items-center justify-center rounded-[6px] px-1 text-[12px] tabular-nums",
        day === today
          ? "bg-interactive font-semibold text-on-interactive"
          : "text-text-primary",
      )}
    >
      {Number(day.slice(8))}
    </span>
  );
}

export function WeekView({
  anchor,
  items,
  today,
  linkJobs,
  onProject,
  empty,
}: WeekViewProps) {
  const text = useText();
  const days = weekOf(anchor);
  return (
    <div
      data-agenda-view="week"
      className="overflow-hidden rounded-lg border border-border-subtle bg-surface-raised"
    >
      <div
        aria-hidden="true"
        className="hidden grid-cols-7 border-b border-border-subtle bg-surface-sunken sm:grid"
      >
        {days.map((day) => (
          <div
            key={day}
            className="flex min-w-0 items-center gap-1 overflow-hidden px-2 py-1 text-[12px] font-medium whitespace-nowrap text-text-secondary"
          >
            <span className="pl-1">{weekdayName(dayOfWeek(day), "short")}</span>
            <DayNumber day={day} today={today} />
          </div>
        ))}
      </div>
      <div className="relative">
        <ol className="m-0 grid list-none grid-cols-1 p-0 sm:grid-cols-7">
          {days.map((day, i) => {
            const on = items.filter((item) => onDay(item, day));
            return (
              <li
                key={day}
                data-day={day}
                className={cx(
                  "grid min-w-0 grid-cols-[3.5rem_minmax(0,1fr)] items-start gap-x-3 px-3 py-2 sm:flex sm:min-h-32 sm:flex-col sm:gap-1 sm:px-1 sm:py-1.5",
                  i > 0 &&
                    "border-t border-border-subtle sm:border-t-0 sm:border-l",
                  i >= 5 && "bg-surface-sunken",
                )}
              >
                <h3 className="m-0 text-[12px] leading-6 font-medium text-text-secondary sm:sr-only">
                  <span className="sr-only">
                    {formatShortDay(day)}
                    {day === today && `, ${text("agenda.today")}`}
                  </span>
                  {/* On a phone the strip on top is gone: each line says its own day. */}
                  <span
                    aria-hidden="true"
                    className="flex items-center gap-1 sm:hidden"
                  >
                    <span>{weekdayName(dayOfWeek(day), "short")}</span>
                    <DayNumber day={day} today={today} />
                  </span>
                </h3>
                {on.length > 0 && (
                  <div className="flex min-w-0 flex-col gap-1">
                    {on.map((item) => (
                      <AgendaChip
                        key={item.key}
                        item={item}
                        linkJobs={linkJobs}
                        onProject={onProject}
                        wrap
                      />
                    ))}
                  </div>
                )}
              </li>
            );
          })}
        </ol>
        {empty && (
          <p
            data-agenda-empty=""
            className="m-0 border-t border-border-subtle px-3 py-3 text-center text-[13px] leading-5 text-text-secondary sm:pointer-events-none sm:absolute sm:inset-0 sm:flex sm:items-center sm:justify-center sm:border-0 sm:p-0"
          >
            <span className="sm:rounded-md sm:bg-surface-raised sm:px-2.5 sm:py-0.5">
              {empty}
            </span>
          </p>
        )}
      </div>
    </div>
  );
}
