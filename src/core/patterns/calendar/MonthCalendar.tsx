// The one month calendar of every agenda (O.56, proef cal.js and the kc rules in app-E.css): the same days,
// bars and legend for everyone. It only lays out; what a bar says and what a click opens come from the module.
import "~/core/i18n/agenda";
import type { CSSProperties, KeyboardEvent, ReactNode } from "react";
import { Link } from "react-router";
import { formatShortDay, weekdayName } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { cx } from "~/core/ui";
import { calendarWeeks, MAX_LANES, weekLanes } from "./calendarLanes";

/**
 * What a bar is. klus and project: firm (purple). voorlopig: a project that is an option or provisional (lighter).
 * ja: you said yes, the company still chooses (dashed). vraag: not answered yet (dotted grey). eigen: your own
 * calendar (grey).
 */
export type CalendarKind = "project" | "voorlopig" | "klus" | "ja" | "vraag" | "eigen";

export interface CalendarEvent {
  key: string;
  /** "YYYY-MM-DD", both included. */
  from: string;
  to: string;
  title: string;
  /** The line beside or under the name, such as "21 van 31" or "16 mensen". */
  sub?: string;
  kind: CalendarKind;
  /** Places still open: a small ring before the name. */
  open?: boolean;
  /** Data attributes the module puts on the bar, such as data-agenda-item for the e2e tests. */
  attrs?: Record<`data-${string}`, string | undefined>;
  /** A page of its own: the bar is a link, so it also opens in a new tab. onEvent is not called. */
  href?: string;
  /** Only to see, such as a held or a blocked day: plain text without a click. Goes before href. */
  static?: boolean;
}

export interface CalendarLegendItem {
  /** A kind of bar, blok for a blocked day, open for the ring. */
  kind: CalendarKind | "blok" | "open";
  label: string;
}

export interface MonthCalendarProps {
  /** "YYYY-MM": the days of another month are muted. */
  month: string;
  /** "YYYY-MM-DD": the number is filled purple. */
  today: string;
  events: CalendarEvent[];
  /** Days that are blocked: striped. */
  blocked?: string[];
  legend?: CalendarLegendItem[];
  /** A click on a bar, with the bar as the anchor for a Popover. */
  onEvent: (event: CalendarEvent, anchor: HTMLElement) => void;
  /** With this, each day is a button. */
  onDay?: (day: string, anchor: HTMLElement) => void;
  /** A click on "+N meer". Without it, onDay; without both, it is plain text. */
  onMore?: (day: string, anchor: HTMLElement) => void;
  /** Above the calendar, such as ‹ › Vandaag, the month and the choice of view. */
  header?: ReactNode;
}

/** The look of a bar per kind, also for the blocks of the week and the squares of the legend. */
export const kindClass: Record<CalendarKind, string> = {
  klus: "border-l-interactive bg-interactive-subtle text-text-primary",
  project: "border-l-interactive bg-interactive-subtle text-text-primary",
  voorlopig: "border-l-border-said-yes bg-surface text-text-primary ring-1 ring-interactive-subtle ring-inset",
  ja: "border-dashed border-l-interactive bg-surface text-text-primary ring-1 ring-border-said-yes ring-inset",
  vraag: "border-dotted border-l-text-muted bg-surface text-text-secondary ring-1 ring-border-subtle ring-inset",
  eigen: "border-l-text-muted bg-surface-sunken text-text-secondary",
};

/** A blocked day, in the month and in the week. */
export const blockedStripes =
  "bg-[repeating-linear-gradient(135deg,var(--surface-tint-warm)_0_6px,var(--surface-weekend)_6px_12px)]";

/** The focus ring inside the calendar: drawn inward, because the card clips what sticks out. */
export const calendarFocus =
  "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-solid focus-visible:outline-focus-ring";

const weekdays = [1, 2, 3, 4, 5, 6, 0] as const;

/** The ring before a name: places still open. What it means follows the name, for a screen reader. */
export function OpenRing({ narrow, corner }: { narrow?: boolean; corner?: boolean }) {
  return (
    <i
      aria-hidden="true"
      data-open=""
      className={cx(
        "block size-2 flex-none self-center rounded-full border-2 border-interactive bg-surface",
        corner
          ? "absolute top-1.5 right-1.5 max-sm:right-1"
          : narrow && "@max-[780px]:absolute @max-[780px]:top-1.5 @max-[780px]:right-1.5 max-sm:right-1",
      )}
    />
  );
}

/** "Nog plekken open" after the name of a bar with the ring, only for a screen reader. */
export function OpenText() {
  const text = useText();
  return <span className="sr-only">{text("agenda.cal.open")}</span>;
}

/** The legend under a calendar: a square per kind, 14 by 10. */
export function CalendarLegend({ items }: { items: CalendarLegendItem[] }) {
  return (
    <div
      data-calendar-legend=""
      className="flex flex-wrap gap-x-5 gap-y-2 border-t border-border-subtle px-4 py-3 text-[12.5px] text-text-secondary"
    >
      {items.map((item) => (
        <span key={item.kind} className="inline-flex items-center gap-[7px]">
          <i
            aria-hidden="true"
            className={cx(
              "inline-block flex-none",
              item.kind === "open"
                ? "size-2 rounded-full border-2 border-interactive bg-surface"
                : item.kind === "blok"
                  ? "h-2.5 w-3.5 bg-[repeating-linear-gradient(135deg,var(--surface-tint-warm)_0_3px,var(--surface-weekend)_3px_6px)] ring-1 ring-border-subtle ring-inset"
                  : cx("h-2.5 w-3.5 border-l-[3px]", kindClass[item.kind]),
            )}
          />
          {item.label}
        </span>
      ))}
    </div>
  );
}

interface CalendarItemProps {
  event: CalendarEvent;
  onEvent: (event: CalendarEvent, anchor: HTMLElement) => void;
  /** The look: the same for a button, a link and plain text. */
  className: string;
  style?: CSSProperties;
  data?: Record<`data-${string}`, string | undefined>;
  children: ReactNode;
}

/**
 * A bar of the month or a block of the week: plain text when it is static, a link with href, otherwise a
 * button that gives itself to onEvent as the anchor.
 */
export function CalendarItem({ event, onEvent, className, style, data, children }: CalendarItemProps) {
  const shared = {
    ...event.attrs,
    ...data,
    "data-kind": event.kind,
    title: event.sub ? `${event.title} · ${event.sub}` : event.title,
    style,
  };
  const clickable = cx(className, "cursor-pointer hover:brightness-[.97]", calendarFocus);
  if (event.static) {
    return (
      <span {...shared} data-static="" className={className}>
        {children}
      </span>
    );
  }
  if (event.href) {
    return (
      <Link {...shared} to={event.href} className={clickable}>
        {children}
      </Link>
    );
  }
  return (
    <button type="button" {...shared} onClick={(click) => onEvent(event, click.currentTarget)} className={clickable}>
      {children}
    </button>
  );
}

function moveDay(event: KeyboardEvent<HTMLElement>, day: string, root: HTMLElement | null) {
  const steps: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
  const step = steps[event.key];
  if (!step || !root) return;
  const days = [...root.querySelectorAll<HTMLElement>("[data-cal-day]")];
  const index = days.findIndex((cell) => cell.dataset.calDay === day);
  const next = days[index + step];
  if (next) {
    event.preventDefault();
    next.focus();
  }
}

/**
 * A month (KORDIS-DESIGN 11.10): Monday first, the weekend and other months a little darker, today in purple.
 * Per week the bars in at most three lanes that never overlap; what does not fit is "+N meer" in a row of its
 * own under the lanes, on a phone as "+N". A bar is a button with its name, a link with href or plain text when
 * it is static. With onDay a day is a button, and the arrows go from day to day.
 */
export function MonthCalendar({
  month,
  today,
  events,
  blocked = [],
  legend,
  onEvent,
  onDay,
  onMore,
  header,
}: MonthCalendarProps) {
  const text = useText();
  const blockedDays = new Set(blocked);
  const more = onMore ?? onDay;

  const calendar = (
    <div
      data-month-calendar=""
      className="@container overflow-hidden rounded-lg border border-border-subtle bg-surface-raised"
    >
      <div aria-hidden="true" className="grid grid-cols-7 bg-surface-sunken">
        {weekdays.map((weekday) => (
          <span
            key={weekday}
            className="min-w-0 overflow-hidden px-2.5 py-[9px] text-[12px] font-semibold whitespace-nowrap text-text-secondary max-sm:px-1 max-sm:py-[7px] max-sm:text-center"
          >
            {weekdayName(weekday, "short")}
          </span>
        ))}
      </div>
      {calendarWeeks(month).map((week) => {
        const { bars, more: hidden } = weekLanes(events, week);
        return (
          <div
            key={week[0]}
            data-week={week[0]}
            // The lanes and the row of "+N meer" under them: as many as MAX_LANES says.
            style={{ "--lanes": MAX_LANES + 1 } as CSSProperties}
            className="relative grid min-h-[112px] grid-cols-7 grid-rows-[30px_repeat(var(--lanes),auto)_minmax(10px,1fr)] border-t border-border-subtle max-sm:min-h-[72px] max-sm:grid-rows-[26px_repeat(var(--lanes),auto)_minmax(6px,1fr)]"
          >
            {week.map((day, i) => {
              const isToday = day === today;
              const isBlocked = blockedDays.has(day);
              const dayLabel = isToday
                ? text("agenda.cal.today", { date: formatShortDay(day) })
                : formatShortDay(day);
              const label = isBlocked ? text("agenda.cal.blocked", { date: dayLabel }) : dayLabel;
              const cellClass = cx(
                "row-span-full flex min-w-0 flex-col items-start px-2 py-1.5 max-sm:p-1",
                i > 0 && "border-l border-border-subtle",
                isBlocked
                  ? blockedStripes
                  : day.slice(0, 7) !== month
                    ? "bg-surface-other-month"
                    : i >= 5 && "bg-surface-weekend",
              );
              const number = (
                <span
                  aria-hidden={onDay ? "true" : undefined}
                  aria-current={!onDay && isToday ? "date" : undefined}
                  className={cx(
                    "inline-grid h-[22px] min-w-[22px] place-items-center rounded-[6px] text-[12px] tabular-nums",
                    isToday
                      ? "bg-interactive font-semibold text-on-interactive"
                      : day.slice(0, 7) === month
                        ? "text-text-secondary"
                        : "text-text-muted",
                  )}
                >
                  {onDay ? (
                    Number(day.slice(8))
                  ) : (
                    <>
                      <span aria-hidden="true">{Number(day.slice(8))}</span>
                      <span className="sr-only">{label}</span>
                    </>
                  )}
                </span>
              );
              const style = { gridColumnStart: i + 1 };
              return onDay ? (
                <button
                  key={day}
                  type="button"
                  data-cal-day={day}
                  data-blocked={isBlocked ? "" : undefined}
                  aria-label={label}
                  aria-current={isToday ? "date" : undefined}
                  onClick={(event) => onDay(day, event.currentTarget)}
                  onKeyDown={(event) => moveDay(event, day, event.currentTarget.closest("[data-month-calendar]"))}
                  style={style}
                  className={cx(
                    cellClass,
                    "cursor-pointer text-left hover:shadow-[inset_0_0_0_1px_var(--border-tint)]",
                    calendarFocus,
                  )}
                >
                  {number}
                </button>
              ) : (
                <div
                  key={day}
                  data-day={day}
                  data-blocked={isBlocked ? "" : undefined}
                  style={style}
                  className={cellClass}
                >
                  {number}
                </div>
              );
            })}
            {bars.map(({ event, start, end, lane, cont, goes }) => {
              const one = start === end;
              return (
                <CalendarItem
                  key={event.key}
                  event={event}
                  onEvent={onEvent}
                  data={{ "data-cont": cont ? "" : undefined, "data-goes": goes ? "" : undefined }}
                  style={{ gridColumn: `${start + 1} / ${end + 2}`, gridRow: lane + 2 }}
                  className={cx(
                    "relative z-[1] mx-1 my-0.5 flex min-w-0 overflow-hidden border-l-[3px] px-2 py-[3px] text-left text-[12px] leading-[1.35] whitespace-nowrap max-sm:mx-0.5 max-sm:my-px max-sm:px-1 max-sm:py-0.5 max-sm:text-[10.5px]",
                    one
                      ? "flex-col items-stretch"
                      : "items-baseline gap-1.5 @max-[780px]:flex-col @max-[780px]:items-stretch @max-[780px]:gap-0",
                    kindClass[event.kind],
                    cont && event.kind !== "vraag" && "border-dashed",
                    goes ? "rounded-none" : "rounded-r-[6px]",
                    event.open && (one ? "pr-[18px]" : "@max-[780px]:pr-[18px]"),
                    event.open && "max-sm:pr-3.5",
                  )}
                >
                  {event.open && <OpenRing narrow corner={one} />}
                  <b
                    className={cx(
                      "block truncate",
                      event.kind === "eigen" ? "font-medium" : "font-semibold",
                    )}
                  >
                    {event.title}
                  </b>
                  {event.sub && (
                    <span className="block truncate text-[11px] text-text-secondary max-sm:hidden @max-[520px]:hidden">
                      {event.sub}
                    </span>
                  )}
                  {event.open && <OpenText />}
                </CalendarItem>
              );
            })}
            {hidden.map((count, i) => {
              if (!count) return null;
              const day = week[i]!;
              const style = { gridColumnStart: i + 1, gridRowStart: MAX_LANES + 2 };
              const moreLabel = text("agenda.cal.more.label", { count, date: formatShortDay(day) });
              // On a phone a column is too narrow for "+1 meer": there it is "+1".
              const shown = (
                <>
                  <span className="sm:hidden">{text("agenda.cal.more.short", { count })}</span>
                  <span className="max-sm:hidden">{text("agenda.cal.more", { count })}</span>
                </>
              );
              return more ? (
                <button
                  key={day}
                  type="button"
                  data-more={day}
                  aria-label={moreLabel}
                  onClick={(event) => more(day, event.currentTarget)}
                  style={style}
                  className={cx(
                    "relative z-[1] mx-2 min-w-0 cursor-pointer justify-self-start truncate py-0.5 text-left text-[11.5px] font-semibold text-interactive max-sm:mx-1",
                    calendarFocus,
                  )}
                >
                  {shown}
                </button>
              ) : (
                <span
                  key={day}
                  data-more={day}
                  style={style}
                  className="relative z-[1] mx-2 min-w-0 truncate py-0.5 text-[11.5px] font-semibold text-interactive max-sm:mx-1"
                >
                  <span aria-hidden="true">{shown}</span>
                  <span className="sr-only">{moreLabel}</span>
                </span>
              );
            })}
          </div>
        );
      })}
      {legend && legend.length > 0 && <CalendarLegend items={legend} />}
    </div>
  );

  if (!header) return calendar;
  return (
    <div className="flex flex-col gap-3.5">
      {header}
      {calendar}
    </div>
  );
}
