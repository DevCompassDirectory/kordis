// The days of the project as ticks, for a shift on more days and for copying (J1 4). A day that has it already is off.
import { formatShortDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { Checkbox } from "~/core/ui";

export interface DayPickerProps {
  label: string;
  days: string[];
  chosen: string[];
  onChange: (days: string[]) => void;
  /** The days where everything stands already. */
  off?: string[];
}

const box = "rounded-md border border-border-subtle px-2.5 py-1.5 has-checked:border-interactive has-checked:bg-interactive-subtle has-disabled:opacity-60";

export function DayPicker({ label, days, chosen, onChange, off = [] }: DayPickerProps) {
  const text = useText();
  const free = days.filter((day) => !off.includes(day));
  return (
    <fieldset className="m-0 min-w-0 border-0 p-0">
      <legend className="mb-2 p-0 text-[13px] leading-5 font-medium">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {free.length > 1 && (
          <span className={box}>
            <Checkbox
              name="all-days"
              checked={chosen.length === free.length}
              indeterminate={chosen.length > 0 && chosen.length < free.length}
              onChange={(on) => onChange(on ? free : [])}
            >
              {text("days.shift.days.all")}
            </Checkbox>
          </span>
        )}
        {days.map((day) => (
          <span key={day} className={box}>
            <Checkbox
              name={`day-${day}`}
              checked={chosen.includes(day)}
              disabled={off.includes(day)}
              onChange={(on) => onChange(on ? [...chosen, day].sort() : chosen.filter((d) => d !== day))}
            >
              {formatShortDay(day)}
              {off.includes(day) && <span className="ml-1.5 text-[12px] text-text-muted">{text("days.copy.there")}</span>}
            </Checkbox>
          </span>
        ))}
      </div>
    </fieldset>
  );
}
