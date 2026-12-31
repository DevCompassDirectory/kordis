// One day of the project (J1 3) as a row that folds open: how many shifts and who stands, and open the shifts with their
// numbers. A day without shifts stays in the list, closed. A shift has no price (J1 8).
import { Plus } from "lucide-react";
import { useText } from "~/core/i18n/useText";
import { addCounts } from "~/core/status/slot";
import { AccordionItem, cx, focusRing } from "~/core/ui";
import { ShiftRow, type ShiftRowProps } from "~/modules/projects/components/days/ShiftRow";
import { longDay } from "~/modules/projects/components/days/shiftText";
import { type PlanningShift, shiftCount } from "~/modules/projects/planning";

export interface DayRowProps extends Pick<ShiftRowProps, "projectId" | "roles" | "canEdit" | "onCount"> {
  day: string;
  shifts: PlanningShift[];
  open: boolean;
  onToggle: (open: boolean) => void;
  /** The shift that lights up. */
  lit: string | null;
  /** Not there while the project has no roles. */
  onAdd?: () => void;
  /** Not there on a project of one day. */
  onCopy?: () => void;
  onMove: () => void;
  onDrop: () => void;
  onAddRole: (shift: PlanningShift) => void;
  onEdit: (shift: PlanningShift) => void;
}

const way = "inline-flex cursor-pointer items-center gap-1 text-[13px] leading-5 font-medium";

export function DayRow({ day, shifts, open, onToggle, lit, onAdd, onCopy, onMove, onDrop, onAddRole, onEdit, ...row }: DayRowProps) {
  const text = useText();
  const count = addCounts(shifts.map(shiftCount));
  const total = shifts.flatMap((s) => s.needs).reduce((n, need) => n + need.count, 0);
  const many = text("shift.count", { count: shifts.length });
  return (
    <AccordionItem
      title={<span data-day-title={day}>{longDay(day)}</span>}
      meta={shifts.length === 0 ? text("days.day.noWork") : total === 0 ? many : text("days.day.standing", { shifts: many, filled: count.filled, total })}
      defaultOpen={open}
      onToggle={onToggle}
      flush
    >
      <div data-day={day} className="flex flex-col gap-3 px-3.5 pt-3 pb-5 sm:px-6">
        {shifts.length > 0 && (
          <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
            {shifts.map((shift) => (
              <ShiftRow key={shift.id} {...row} shift={shift} lit={lit === shift.id} onAddRole={() => onAddRole(shift)} onEdit={() => onEdit(shift)} />
            ))}
          </ul>
        )}
        {row.canEdit && (
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {onAdd && (
              <button
                type="button"
                onClick={onAdd}
                aria-label={text("days.shift.addDay.label", { day: longDay(day) })}
                className={cx(way, "text-interactive hover:text-interactive-hover", focusRing)}
              >
                <Plus aria-hidden="true" className="size-3.5" />
                {text("days.shift.addDay")}
              </button>
            )}
            {onCopy && shifts.length > 0 && (
              <button
                type="button"
                onClick={onCopy}
                aria-label={text("days.copy.label", { day: longDay(day) })}
                className={cx(way, "text-text-secondary hover:text-text-primary", focusRing)}
              >
                {text("days.copy")}
              </button>
            )}
            {shifts.length > 0 && (
              <button
                type="button"
                onClick={onMove}
                aria-label={text("days.day.move.label", { day: longDay(day) })}
                className={cx(way, "text-text-secondary hover:text-text-primary", focusRing)}
              >
                {text("days.day.move")}
              </button>
            )}
            <button
              type="button"
              onClick={onDrop}
              aria-label={text("days.day.drop.label", { day: longDay(day) })}
              className={cx(way, "text-text-secondary hover:text-text-primary", focusRing)}
            >
              {text("days.day.drop")}
            </button>
          </div>
        )}
        {!row.canEdit && shifts.length === 0 && <p className="m-0 text-[13px] leading-5 text-text-muted">{text("days.day.noWork")}</p>}
      </div>
    </AccordionItem>
  );
}
