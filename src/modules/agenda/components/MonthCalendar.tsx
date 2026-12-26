// The month of Beschikbaarheid (F5 3.2). Per day: free, a job in Kordis, blocked by himself, held for an
// inquiry, or a fixed rule. Tapping the first and the last day, or dragging over them, chooses a period to
// block (F5 4). Each day is a button, so the keyboard works as well.
import {
  Ban,
  Briefcase,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  Clock,
  type LucideIcon,
  Repeat,
} from "lucide-react";
import { useRef } from "react";
import {
  formatDay,
  formatMonth,
  formatShortDay,
  formatTime,
  weekdayName,
} from "~/core/i18n/format";
import type { TextFunction } from "~/core/i18n/useText";
import { useText } from "~/core/i18n/useText";
import { cx, focusRing } from "~/core/ui";
import type { BusyTime, DayState } from "~/modules/agenda/availability";
import {
  dragDays,
  inSelection,
  monthWeeks,
  type Selection,
  tapDay,
  weekdaysFromMonday,
} from "~/modules/agenda/calendar";

export interface MonthCalendarProps {
  month: string;
  days: DayState[];
  today: string;
  selection: Selection | null;
  onSelect: (selection: Selection | null) => void;
  onMonth: (step: -1 | 1) => void;
  /** The month of today: no earlier month, the past cannot be blocked. */
  canGoBack: boolean;
  /** What is busy in his own calendars, per day (F5 10). Only for himself. */
  busy?: Map<string, BusyTime[]>;
}

/** A busy time in his own calendar: begin and end and the name of the calendar, never a title (F5 10). */
export function busyLabel(text: TextFunction, time: BusyTime): string {
  return time.allDay
    ? text("availability.day.busy.allDay", { calendar: time.calendar })
    : text("availability.day.busy", {
        calendar: time.calendar,
        start: formatTime(time.startsAt),
        end: formatTime(time.endsAt),
      });
}

/** What a day holds, in words, for its button and for a screen reader. */
export function dayLabel(
  text: TextFunction,
  state: DayState | undefined,
  day: string,
  busy: BusyTime[] = [],
): string {
  const parts: string[] = [];
  for (const orgName of state?.jobs ?? [])
    parts.push(text("availability.day.job", { orgName }));
  if (state?.blocked) parts.push(text("availability.day.blocked"));
  for (const hold of state?.held ?? [])
    parts.push(
      text("availability.day.held", {
        orgName: hold.orgName,
        date: formatDay(hold.until),
      }),
    );
  if (state?.rule) parts.push(text("availability.day.rule"));
  for (const time of busy) parts.push(busyLabel(text, time));
  if (parts.length === 0) parts.push(text("availability.day.free"));
  return `${formatShortDay(day)}: ${parts.join(", ")}`;
}

const marks: Array<{
  key: "jobs" | "blocked" | "held" | "rule";
  icon: LucideIcon;
}> = [
  { key: "jobs", icon: Briefcase },
  { key: "blocked", icon: Ban },
  { key: "held", icon: Clock },
  { key: "rule", icon: Repeat },
];

const noBusy: BusyTime[] = [];

const stepButton = cx(
  focusRing,
  "flex size-8 items-center justify-center rounded-md border border-border-default bg-surface hover:bg-surface-sunken disabled:opacity-40",
);

const has = (state: DayState | undefined, key: (typeof marks)[number]["key"]) =>
  !!state &&
  (key === "jobs"
    ? state.jobs.length > 0
    : key === "held"
      ? state.held.length > 0
      : state[key]);

export function MonthCalendar({
  month,
  days,
  today,
  selection,
  onSelect,
  onMonth,
  canGoBack,
  busy,
}: MonthCalendarProps) {
  const text = useText();
  const byDay = new Map(days.map((d) => [d.day, d]));
  // Dragging: where it began, and whether it moved over another day. A drag ends without a click.
  const drag = useRef<{ from: string; moved: boolean } | null>(null);
  const dragged = useRef(false);

  function click(day: string) {
    if (dragged.current) {
      dragged.current = false;
      return;
    }
    onSelect(tapDay(selection, day));
  }

  return (
    <div
      className="flex flex-col gap-3"
      onPointerUp={() => {
        if (drag.current?.moved) dragged.current = true;
        drag.current = null;
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          className={stepButton}
          onClick={() => onMonth(-1)}
          disabled={!canGoBack}
          aria-label={text("availability.month.previous")}
        >
          <ChevronLeft aria-hidden="true" className="h-4 w-4" />
        </button>
        <h2
          className="text-[15px] font-semibold first-letter:uppercase"
          aria-live="polite"
        >
          {formatMonth(month)}
        </h2>
        <button
          type="button"
          className={stepButton}
          onClick={() => onMonth(1)}
          aria-label={text("availability.month.next")}
        >
          <ChevronRight aria-hidden="true" className="h-4 w-4" />
        </button>
      </div>
      <p className="text-[13px] text-text-secondary">
        {text("availability.calendar.hint")}
      </p>
      <table className="w-full table-fixed border-separate border-spacing-1">
        <thead>
          <tr>
            {weekdaysFromMonday.map((weekday) => (
              <th
                key={weekday}
                scope="col"
                className="text-[12px] font-medium text-text-muted"
              >
                <abbr title={weekdayName(weekday)} className="no-underline">
                  {weekdayName(weekday, "short")}
                </abbr>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {monthWeeks(month).map((week, w) => (
            <tr key={w}>
              {week.map((day, i) => {
                if (!day) return <td key={i} />;
                const state = byDay.get(day);
                const busyTimes = busy?.get(day) ?? noBusy;
                const past = day < today;
                const chosen = inSelection(selection, day);
                return (
                  <td key={day}>
                    <button
                      type="button"
                      data-day={day}
                      disabled={past}
                      aria-pressed={chosen}
                      aria-label={dayLabel(text, state, day, busyTimes)}
                      title={dayLabel(text, state, day, busyTimes)}
                      data-busy={busyTimes.length > 0 ? "" : undefined}
                      onClick={() => click(day)}
                      onPointerDown={(event) => {
                        if (event.pointerType === "mouse" && event.button !== 0)
                          return;
                        drag.current = { from: day, moved: false };
                      }}
                      onPointerEnter={() => {
                        if (!drag.current || drag.current.from === day) return;
                        drag.current.moved = true;
                        onSelect(dragDays(drag.current.from, day));
                      }}
                      className={cx(
                        focusRing,
                        "flex h-14 w-full touch-none select-none flex-col items-center justify-between rounded-md border px-1 py-1.5 text-[13px]",
                        chosen
                          ? "border-interactive bg-interactive text-on-interactive"
                          : state?.blocked || state?.rule
                            ? "border-dashed border-border-strong bg-surface-sunken text-text-secondary"
                            : state && state.jobs.length > 0
                              ? "border-transparent bg-interactive-subtle text-interactive"
                              : "border-border-subtle bg-surface",
                        past && "opacity-40",
                        day === today && !chosen && "font-semibold underline",
                      )}
                    >
                      <span aria-hidden="true">{Number(day.slice(8))}</span>
                      <span
                        aria-hidden="true"
                        className="flex max-w-full gap-0.5 overflow-hidden"
                      >
                        {marks
                          .filter((m) => has(state, m.key))
                          .map(({ key, icon: Icon }) => (
                            <Icon key={key} className="h-3 w-3" />
                          ))}
                        {busyTimes.length > 0 && (
                          <CalendarClock className="h-3 w-3" />
                        )}
                      </span>
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <ul
        aria-hidden="true"
        className="flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-text-secondary"
      >
        <li className="flex items-center gap-1.5">
          <Briefcase className="h-3 w-3" />
          {text("availability.legend.job")}
        </li>
        <li className="flex items-center gap-1.5">
          <Ban className="h-3 w-3" />
          {text("availability.day.blocked")}
        </li>
        <li className="flex items-center gap-1.5">
          <Clock className="h-3 w-3" />
          {text("availability.legend.held")}
        </li>
        <li className="flex items-center gap-1.5">
          <Repeat className="h-3 w-3" />
          {text("availability.day.rule")}
        </li>
        {busy && (
          <li className="flex items-center gap-1.5">
            <CalendarClock className="h-3 w-3" />
            {text("availability.legend.busy")}
          </li>
        )}
      </ul>
    </div>
  );
}
