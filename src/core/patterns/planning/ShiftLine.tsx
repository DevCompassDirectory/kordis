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
}

/** The day a moment falls on in Dutch time, as 2027-03-03. */
export function shiftDayOf(moment: string): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: shiftTimeZone, year: "numeric", month: "2-digit", day: "2-digit" })
    .format(new Date(moment));
}

/**
 * A shift in one line: the day, the name, the times and the role (COMPONENTS 4.15). There is no prop for a
 * price, a count or the names of others: a shift has no rate of its own, and whoever stands on a shift does
 * not see who else does.
 */
export function ShiftLine({ day, startsAt, endsAt, roleName, name, state, removedOn }: ShiftLineProps) {
  const text = useText();
  const start = formatTime(startsAt, shiftTimeZone);
  const end = formatTime(endsAt, shiftTimeZone);
  const nextDay = shiftDayOf(endsAt) > day;
  const line = text(nextDay ? "shift.line.nextDay" : "shift.line", { name: name ?? "", start, end }).replace(/^, /, "");
  return (
    <span className="inline-flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-[14px] leading-[22px]" data-shift-day={day}>
      <span className="font-medium text-text-primary">{formatShortDay(day)}</span>
      <span className="text-text-primary tabular-nums">{line}</span>
      {roleName && <span className="text-text-secondary">{text("shift.role", { role: roleName })}</span>}
      {state && (
        <span className="rounded-sm bg-surface-sunken px-1.5 text-[13px] text-text-secondary" data-state={state}>
          {text(`status.shift.${state}` as TextKey, state === "removed" && removedOn ? { date: formatShortDay(removedOn) } : {})}
        </span>
      )}
    </span>
  );
}
