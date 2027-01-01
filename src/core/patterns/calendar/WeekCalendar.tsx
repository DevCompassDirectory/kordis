// A week of the agenda (O.56, proef bedrijf/agenda.html .weekv): seven columns, per day the events that touch
// it as blocks in the same kinds as the month. No bars over the days and no lanes. On a phone each day is a row.
// A blocked day is striped, as in the month.
import "~/core/i18n/agenda";
import { dayOfWeek, formatShortDay, weekdayName } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { cx } from "~/core/ui";
import { eventsOnDay } from "./calendarLanes";
import {
  blockedStripes,
  CalendarItem,
  CalendarLegend,
  kindClass,
  OpenRing,
  OpenText,
  type CalendarEvent,
  type CalendarLegendItem,
} from "./MonthCalendar";

export interface WeekCalendarProps {
  /** Seven days "YYYY-MM-DD", Monday first. */
  days: string[];
  today: string;
  events: CalendarEvent[];
  /** Days that are blocked: striped, as in the month. */
  blocked?: string[];
  /** A click on a block, with the block as the anchor for a Popover. */
  onEvent: (event: CalendarEvent, anchor: HTMLElement) => void;
  legend?: CalendarLegendItem[];
}

export function WeekCalendar({ days, today, events, blocked = [], onEvent, legend }: WeekCalendarProps) {
  const text = useText();
  const blockedDays = new Set(blocked);
  return (
    <div
      data-week-calendar=""
      className="overflow-hidden rounded-lg border border-border-subtle bg-surface-raised"
    >
      <div className="grid grid-cols-7 max-sm:grid-cols-1">
        {days.map((day, i) => {
          const isToday = day === today;
          const weekend = i >= 5;
          const isBlocked = blockedDays.has(day);
          const onThisDay = eventsOnDay(events, day);
          const dayLabel = isToday ? text("agenda.cal.today", { date: formatShortDay(day) }) : formatShortDay(day);
          return (
            <div
              key={day}
              data-day={day}
              data-blocked={isBlocked ? "" : undefined}
              className={cx(
                "flex min-h-[220px] min-w-0 flex-col max-sm:grid max-sm:min-h-0 max-sm:grid-cols-[70px_minmax(0,1fr)]",
                i > 0 && "border-l border-border-subtle max-sm:border-t max-sm:border-l-0",
                isBlocked ? blockedStripes : weekend && "bg-surface-weekend",
              )}
            >
              <h3
                aria-current={isToday ? "date" : undefined}
                className="m-0 flex items-center gap-1.5 bg-surface-sunken px-2.5 py-2 text-[12px] font-normal text-text-secondary max-sm:items-start max-sm:bg-transparent"
              >
                <span aria-hidden="true">{weekdayName(dayOfWeek(day), "short")}</span>
                <b
                  aria-hidden="true"
                  className={cx(
                    "inline-grid h-[22px] min-w-[22px] place-items-center rounded-[6px] tabular-nums",
                    isToday ? "bg-interactive font-semibold text-on-interactive" : "font-medium text-text-primary",
                  )}
                >
                  {Number(day.slice(8))}
                </b>
                <span className="sr-only">
                  {isBlocked ? text("agenda.cal.blocked", { date: dayLabel }) : dayLabel}
                </span>
              </h3>
              <div className="flex min-w-0 flex-col gap-1.5 px-1.5 py-2">
                {onThisDay.map((event) => (
                  <CalendarItem
                    key={event.key}
                    event={event}
                    onEvent={onEvent}
                    className={cx(
                      "relative flex min-w-0 flex-col border-l-[3px] px-2 py-1.5 text-left text-[12px] leading-[1.35]",
                      kindClass[event.kind],
                      event.open && "pr-[22px]",
                    )}
                  >
                    {event.open && (
                      <span className="absolute top-2 right-[7px]">
                        <OpenRing />
                      </span>
                    )}
                    <b className={cx("block truncate", event.kind === "eigen" ? "font-medium" : "font-semibold")}>
                      {event.title}
                    </b>
                    {event.sub && <span className="block truncate text-[11px] text-text-secondary">{event.sub}</span>}
                    {event.open && <OpenText />}
                  </CalendarItem>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      {legend && legend.length > 0 && <CalendarLegend items={legend} />}
    </div>
  );
}
