// A shift as a row of a List (J2 3, E6): the day, then the name and the times with the role muted under it, and on
// the right what the place is or what you can do with it. The panel of a person, the panel of a crewlid and the
// shifts of Persoon inhuren list their shifts with it, so the days line up in one column.
import type { ReactNode } from "react";
import { formatShortDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { useShiftText } from "~/core/patterns";
import { ListRow } from "~/core/ui";

/** The columns of a List of ShiftListRows: the day, the shift, and what stands on the right. */
export const shiftColumns = ["auto", "minmax(0,1fr)", "auto"] as const;

export function ShiftListRow({
  day,
  startsAt,
  endsAt,
  name,
  roleName,
  note,
  trailing,
}: {
  day: string;
  startsAt: string;
  endsAt: string;
  name?: string;
  roleName?: string;
  /** Under the role: a word for the place, such as Afgemeld. */
  note?: ReactNode;
  /** On the right: what the place is, or a handling such as Plek intrekken. */
  trailing?: ReactNode;
}) {
  const text = useText();
  const line = useShiftText()({ day, startsAt, endsAt, name });
  return (
    <ListRow
      primary={
        <span className="whitespace-nowrap tabular-nums" data-shift-day={day}>
          {formatShortDay(day)}
        </span>
      }
      secondary={[
        <span key="shift" className="flex min-w-0 flex-col gap-0.5">
          <span className="text-[14px] leading-5 text-text-primary tabular-nums">
            {line}
          </span>
          {roleName && (
            <span className="text-[12px] leading-[18px] text-text-muted">
              {text("shift.role", { role: roleName })}
            </span>
          )}
          {note}
        </span>,
      ]}
      trailing={trailing}
      stackOnPhone
    />
  );
}
