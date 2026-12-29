// One day of the project (J1 3): its shifts, per shift who is needed and how many stand already. A day without
// shifts stays in the list, folded, as Geen werk op deze dag. A shift has no price (J1 8).
import {
  dayOfWeek,
  formatDay,
  formatTime,
  weekdayName,
} from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { shiftTimeZone } from "~/core/patterns";
import { Button, Dropdown, Pill } from "~/core/ui";
import { type PlanningShift, shiftCount } from "~/modules/projects/planning";

export interface DayCardProps {
  day: string;
  shifts: PlanningShift[];
  roleNames: Map<string, string>;
  canEdit: boolean;
  onAdd: () => void;
  onCopy: () => void;
  onEdit: (shift: PlanningShift) => void;
  onEveryDay: (shift: PlanningShift) => void;
  onRemove: (shift: PlanningShift) => void;
}

function ShiftRow({
  shift,
  roleNames,
  canEdit,
  onEdit,
  onEveryDay,
  onRemove,
}: { shift: PlanningShift } & Omit<
  DayCardProps,
  "day" | "shifts" | "onAdd" | "onCopy"
>) {
  const text = useText();
  const count = shiftCount(shift);
  const total = shift.needs.reduce((n, need) => n + need.count, 0);
  const start = formatTime(shift.startsAt, shiftTimeZone);
  const end = formatTime(shift.endsAt, shiftTimeZone);
  const nextDay = end <= start;
  return (
    <li
      className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-border-subtle px-4 py-3 first:border-t-0"
      data-shift={shift.id}
    >
      <div className="flex min-w-0 flex-col gap-1.5">
        <span className="text-[14px] leading-5 font-medium tabular-nums">
          {text(nextDay ? "shift.line.nextDay" : "shift.line", {
            name: shift.name,
            start,
            end,
          })}
        </span>
        {shift.needs.length > 0 ? (
          // One label per role, so a long list of roles wraps between roles and never inside one (D.7).
          <span className="flex flex-wrap gap-1.5">
            {shift.needs.map((need) => (
              <Pill
                key={need.roleId}
                tone="neutral"
              >{`${need.count} × ${roleNames.get(need.roleId) ?? ""}`}</Pill>
            ))}
          </span>
        ) : (
          <span className="text-[13px] leading-5 text-text-muted">
            {text("days.shift.needs.none")}
          </span>
        )}
        {count.over > 0 && (
          <span className="text-[13px] leading-5 text-text-secondary">
            {text("days.over")}
          </span>
        )}
      </div>
      <div className="ml-auto flex items-center gap-2">
        {total > 0 && (
          <span data-shift-count="">
            <Pill tone={count.filled >= total ? "brand" : "neutral"} dot>
              {text("days.day.filled", { filled: count.filled, total })}
            </Pill>
          </span>
        )}
        {canEdit && (
          <Dropdown
            align="end"
            trigger={text("common.more")}
            items={[
              { label: text("common.edit"), onSelect: () => onEdit(shift) },
              {
                label: text("days.shift.everyDay"),
                onSelect: () => onEveryDay(shift),
              },
              {
                label: text("days.remove"),
                danger: true,
                onSelect: () => onRemove(shift),
              },
            ]}
          />
        )}
      </div>
    </li>
  );
}

export function DayCard({
  day,
  shifts,
  canEdit,
  onAdd,
  onCopy,
  ...rest
}: DayCardProps) {
  const text = useText();
  const title = text("days.day.title", {
    weekday: weekdayName(dayOfWeek(day)),
    date: formatDay(day),
  });
  return (
    <section
      data-day={day}
      aria-label={title}
      className="overflow-hidden rounded-lg border border-border-subtle bg-surface-raised shadow-sm"
    >
      {/* The day as the head of its card, on a quieter ground; the shifts as rows under it (D.7). */}
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 bg-surface-sunken px-4 py-2">
        <h3 className="m-0 text-[14px] leading-[22px] font-semibold first-letter:uppercase">
          {title}
        </h3>
        <div className="flex items-center gap-2">
          {shifts.length === 0 && (
            <span className="text-[13px] leading-5 text-text-muted">
              {text("days.day.noWork")}
            </span>
          )}
          {canEdit && shifts.length > 0 && (
            <Button size="sm" variant="ghost" onClick={onCopy}>
              {text("days.copy")}
            </Button>
          )}
          {canEdit && (
            <Button size="sm" onClick={onAdd}>
              {text("days.shift.add")}
            </Button>
          )}
        </div>
      </div>
      {shifts.length > 0 && (
        <ul className="m-0 list-none border-t border-border-subtle p-0">
          {shifts.map((shift) => (
            <ShiftRow
              key={shift.id}
              shift={shift}
              {...rest}
              canEdit={canEdit}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
