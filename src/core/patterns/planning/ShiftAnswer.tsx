import { useText } from "~/core/i18n/useText";
import { Checkbox } from "~/core/ui";
import { ShiftLine, type ShiftLineProps, useShiftText } from "./ShiftLine";

export interface ShiftAnswerProps {
  /** All ticked when it opens: the invitation asks them all (D2). */
  shifts: Array<{
    id: string;
    line: ShiftLineProps;
    checked: boolean;
    note?: string | null;
  }>;
  onToggle: (id: string, checked: boolean) => void;
  onAll: () => void;
}

/**
 * The shifts of an invitation, each with a tick (COMPONENTS 4.17): what he unticks he does not do, and comes open
 * for someone else. The button that accepts stays with the page, because it says how many: Accepteer 3 van de 5.
 */
export function ShiftAnswer({ shifts, onToggle, onAll }: ShiftAnswerProps) {
  const text = useText();
  const shiftText = useShiftText();
  const checked = shifts.filter((s) => s.checked).length;
  return (
    <div data-shift-answer className="flex flex-col gap-3">
      <ul className="m-0 list-none overflow-hidden rounded-xl border border-border-subtle bg-surface p-0">
        {shifts.map((s) => (
          <li
            key={s.id}
            data-shift={s.id}
            className="flex flex-col gap-1 border-t border-border-faint px-4 py-3 first:border-t-0"
          >
            <Checkbox
              name={`shift-${s.id}`}
              checked={s.checked}
              onChange={(value) => onToggle(s.id, value)}
            >
              <span className="sr-only">
                {text("job.shifts.check", {
                  shift: shiftText(s.line),
                  date: s.line.day,
                })}
              </span>
              <ShiftLine {...s.line} />
            </Checkbox>
            {s.note && (
              <p className="m-0 pl-7 text-[13px] leading-5 text-text-secondary">
                {s.note}
              </p>
            )}
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center gap-3 text-[14px] leading-[21px] text-text-secondary">
        <span data-shift-count>
          {text("job.shifts.count", { checked, total: shifts.length })}
        </span>
        {checked < shifts.length && (
          <button
            type="button"
            className="font-semibold text-text-link hover:underline underline-offset-2"
            onClick={onAll}
          >
            {text("job.shifts.all")}
          </button>
        )}
      </div>
    </div>
  );
}
