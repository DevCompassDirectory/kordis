// The window at "+N meer" (O.57): everything on that day, in the order of the calendar. A line opens what the bar
// would open, such as the window of a project at the same place: a link when the bar is a link, plain text when
// the bar only shows. The company has no view of one day.
import type { ReactNode } from "react";
import { Link } from "react-router";
import { type CalendarEvent, eventsOnDay } from "~/core/patterns";
import { formatShortDay } from "~/core/i18n/format";
import { cx, focusRing, Popover } from "~/core/ui";
import { KindSwatch } from "~/modules/agenda/components/KindSwatch";

export interface DayWindowProps {
  day: string;
  events: CalendarEvent[];
  anchor: HTMLElement;
  onClose: () => void;
  onEvent: (event: CalendarEvent, anchor: HTMLElement) => void;
}

const line =
  "flex w-full min-w-0 items-center gap-2.5 px-3.5 py-1.5 text-left text-[13px] leading-5";
const clickable = cx(
  focusRing,
  line,
  "text-text-primary no-underline hover:bg-surface-sunken",
);

export function DayWindow({
  day,
  events,
  anchor,
  onClose,
  onEvent,
}: DayWindowProps) {
  const date = formatShortDay(day);
  const on = eventsOnDay(events, day);
  const row = (event: CalendarEvent, children: ReactNode) => {
    if (event.static)
      return (
        <div data-static="" className={line}>
          {children}
        </div>
      );
    if (event.href)
      return (
        <Link to={event.href} className={clickable}>
          {children}
        </Link>
      );
    return (
      <button
        type="button"
        onClick={() => onEvent(event, anchor)}
        className={clickable}
      >
        {children}
      </button>
    );
  };
  return (
    <Popover
      anchor={anchor}
      onClose={onClose}
      label={date}
      className="w-[300px]"
    >
      <p className="m-0 px-3.5 pt-2 pb-1 text-[14px] leading-5 font-semibold">
        {date}
      </p>
      <ul className="m-0 list-none p-0 pb-1">
        {on.map((event) => (
          <li key={event.key}>
            {row(
              event,
              <>
                <KindSwatch kind={event.kind} />
                <span className="min-w-0 flex-1 truncate font-medium">
                  {event.title}
                </span>
                {event.sub && (
                  <span className="flex-none text-[12px] text-text-secondary tabular-nums">
                    {event.sub}
                  </span>
                )}
              </>,
            )}
          </li>
        ))}
      </ul>
    </Popover>
  );
}
