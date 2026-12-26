import "~/core/i18n/availability";
import { formatShortDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { cx } from "~/core/ui";

export interface AvailabilityStripProps {
  /** Precisely what network_availability gives: a day, and yes or no. */
  days: Array<{ day: string; isAvailable: boolean }>;
  /** The days that matter here, such as the period of a role. */
  highlight?: { from: string; to: string };
  /** With a name the fixed line stands under the strip: available is not a promise (COMPONENTS 4.11). */
  name?: string;
}

/**
 * Per day only whether someone can be asked. There is no prop for a reason, for hours or for whom he
 * works then: the function does not give them either (F5 7, COMPONENTS 4.11). Never green or orange:
 * free is the brand colour, not available an empty square with a dashed edge.
 */
export function AvailabilityStrip({
  days,
  highlight,
  name,
}: AvailabilityStripProps) {
  const text = useText();
  const inHighlight = (day: string) =>
    !!highlight && day >= highlight.from && day <= highlight.to;
  return (
    <div className="flex flex-col gap-2">
      {/* Two weeks a row, a week a row on a phone: every weekday stays in its own column. */}
      <ul
        className="m-0 grid max-w-[17.25rem] list-none grid-cols-7 gap-1 p-0 sm:max-w-[34.75rem] sm:grid-cols-14"
        aria-label={text("availability.strip.label")}
      >
        {days.map(({ day, isAvailable }) => {
          const label = text("availability.strip.day", {
            date: formatShortDay(day),
            state: text(
              isAvailable
                ? "availability.strip.available"
                : "availability.strip.unavailable",
            ),
          });
          const [weekday, number] = formatShortDay(day).split(" ");
          return (
            <li
              key={day}
              aria-label={label}
              title={label}
              data-day={day}
              data-available={isAvailable}
              className={cx(
                "flex h-11 min-w-0 flex-col items-center justify-center rounded-md text-xs leading-tight",
                isAvailable
                  ? "bg-interactive-subtle text-interactive"
                  : "border border-dashed border-border-strong text-text-muted",
                inHighlight(day) &&
                  "ring-2 ring-interactive ring-offset-1 ring-offset-surface",
              )}
            >
              <span aria-hidden="true">{weekday}</span>
              <span aria-hidden="true" className="font-medium">
                {number}
              </span>
            </li>
          );
        })}
      </ul>
      <div
        aria-hidden="true"
        className="flex flex-wrap gap-4 text-xs text-text-secondary"
      >
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-sm bg-interactive-subtle" />
          {text("availability.strip.available")}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-sm border border-dashed border-border-strong" />
          {text("availability.strip.unavailable")}
        </span>
      </div>
      {name && (
        <p className="m-0 text-[13px] leading-5 text-text-secondary">
          {text("availability.strip.note", { name })}
        </p>
      )}
    </div>
  );
}
