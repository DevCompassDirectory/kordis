// One day of the project (J1 3) as a row that folds open: how many shifts and who stands, and open the shifts with their
// numbers. A day without shifts stays in the list, closed; days without shifts that follow each other are one row,
// EmptyDaysRow, so opbouw on the 15th and afbouw on the 22nd do not have six empty rows between them (Pascal, 31-12).
// A shift has no price (J1 8).
import { Plus } from "lucide-react";
import { formatShortDay } from "~/core/i18n/format";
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

/**
 * Two or more days in a row without shifts. Open, every day stands as a line with Shift op deze dag and Dag laten
 * vervallen; a shift on one of them makes that day its own DayRow again.
 */
export function EmptyDaysRow({
  days,
  canEdit,
  onAdd,
  onDrop,
}: {
  days: string[];
  canEdit: boolean;
  onAdd?: (day: string) => void;
  onDrop: (day: string) => void;
}) {
  const text = useText();
  const first = days[0]!;
  const last = days.at(-1)!;
  const start = formatShortDay(first);
  const from = first.slice(0, 7) === last.slice(0, 7) ? start.split(" ").slice(0, 2).join(" ") : start;
  return (
    <AccordionItem
      title={<span data-empty-days={`${first}|${last}`}>{text("common.periodShort", { from, to: formatShortDay(last) })}</span>}
      meta={text("days.empty.meta", { count: days.length })}
      flush
    >
      <ul className="m-0 flex list-none flex-col p-0 px-3.5 pt-1 pb-4 sm:px-6">
        {days.map((day) => (
          <li
            key={day}
            data-day={day}
            className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-border-faint py-2.5 last:border-b-0"
          >
            <span className="text-[13.5px] leading-5">{longDay(day)}</span>
            {canEdit ? (
              <span className="flex flex-wrap gap-x-5 gap-y-1">
                {onAdd && (
                  <button
                    type="button"
                    onClick={() => onAdd(day)}
                    aria-label={text("days.shift.addDay.label", { day: longDay(day) })}
                    className={cx(way, "text-interactive hover:text-interactive-hover", focusRing)}
                  >
                    <Plus aria-hidden="true" className="size-3.5" />
                    {text("days.shift.addDay")}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onDrop(day)}
                  aria-label={text("days.day.drop.label", { day: longDay(day) })}
                  className={cx(way, "text-text-secondary hover:text-text-primary", focusRing)}
                >
                  {text("days.day.drop")}
                </button>
              </span>
            ) : (
              <span className="text-[13px] leading-5 text-text-muted">{text("days.day.noWork")}</span>
            )}
          </li>
        ))}
      </ul>
    </AccordionItem>
  );
}
