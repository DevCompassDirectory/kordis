import "~/core/i18n/planning";
import { formatShortDay, formatTime } from "~/core/i18n/format";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import type { ShiftState } from "~/core/status/slot";

/** Shifts are planned in Dutch time (DATABASE 15.1). */
export const shiftTimeZone = "Europe/Amsterdam";

export interface ShiftLineProps {
  /** The day the shift belongs to: the day it starts, also when it ends after midnight. */
  day: string;
  /** Moments, as project_planning gives them. */
  startsAt: string;
  endsAt: string;
  roleName?: string;
  /** The free name of the shift, such as opbouw. */
  name?: string;
  /** Only for whoever stands on it (D2, F4, G1). */
  state?: ShiftState;
  /** With state removed: the day it lapsed. */
  removedOn?: string;
  /** Leave the day out, where the line already stands under a heading with its day. */
  hideDay?: boolean;
}

/** The day a moment falls on in Dutch time, as 2027-03-03. */
export function shiftDayOf(moment: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: shiftTimeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(moment));
}

/**
 * A day and a time of day in Dutch time as a moment, such as 2027-03-03 and 08:00 as 2027-03-03T07:00:00.000Z.
 * An end before or at the start is on the next day: that is how a shift past midnight is entered.
 */
export function shiftMoment(day: string, time: string, after?: string): string {
  const [y, m, d] = day.split("-").map(Number);
  const [h, mi] = time.split(":").map(Number);
  const guess = Date.UTC(y!, m! - 1, d!, h!, mi!);
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: shiftTimeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  })
    .formatToParts(new Date(guess))
    .reduce<Record<string, number>>(
      (all, part) =>
        part.type === "literal"
          ? all
          : { ...all, [part.type]: Number(part.value) },
      {},
    );
  const shown = Date.UTC(
    parts.year!,
    parts.month! - 1,
    parts.day!,
    parts.hour!,
    parts.minute!,
  );
  let moment = guess - (shown - guess);
  if (after && moment <= new Date(after).getTime()) moment += 24 * 3600 * 1000;
  return new Date(moment).toISOString();
}

/** The time of day of a moment in Dutch time, as 08:00. */
export function shiftTimeOf(moment: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: shiftTimeZone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date(moment));
}

/** The name and the times of a shift as one text, as opbouw, 08:00 tot 19:00: for a summary line. */
export function useShiftText() {
  const text = useText();
  return ({
    day,
    startsAt,
    endsAt,
    name,
  }: Pick<ShiftLineProps, "day" | "startsAt" | "endsAt" | "name">) => {
    const start = formatTime(startsAt, shiftTimeZone);
    const end = formatTime(endsAt, shiftTimeZone);
    const nextDay = shiftDayOf(endsAt) > day;
    return text(nextDay ? "shift.line.nextDay" : "shift.line", {
      name: name ?? "",
      start,
      end,
    }).replace(/^, /, "");
  };
}

/**
 * A shift in one line: the day, the name, the times and the role (COMPONENTS 4.15). There is no prop for a
 * price, a count or the names of others: a shift has no rate of its own, and whoever stands on a shift does
 * not see who else does.
 */
export function ShiftLine({
  day,
  startsAt,
  endsAt,
  roleName,
  name,
  state,
  removedOn,
  hideDay = false,
}: ShiftLineProps) {
  const text = useText();
  const line = useShiftText()({ day, startsAt, endsAt, name });
  return (
    <span
      className="inline-flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-[14px] leading-[22px]"
      data-shift-day={day}
    >
      {!hideDay && (
        <span className="font-medium text-text-primary">
          {formatShortDay(day)}
        </span>
      )}
      <span className="text-text-primary tabular-nums">{line}</span>
      {roleName && (
        <span className="text-text-secondary">
          {text("shift.role", { role: roleName })}
        </span>
      )}
      {state && (
        <span
          className="rounded-sm bg-surface-sunken px-1.5 text-[13px] text-text-secondary"
          data-state={state}
        >
          {text(
            `status.shift.${state}` as TextKey,
            state === "removed" && removedOn
              ? { date: formatShortDay(removedOn) }
              : {},
          )}
        </span>
      )}
    </span>
  );
}
