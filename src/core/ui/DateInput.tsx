import { cx } from "./focus";
import { useField } from "./Field";
import { inputClass } from "./inputStyle";

export interface DateInputProps {
  name: string;
  /** A day without a time, as 2027-06-12 (CLAUDE.md: een dag zonder tijd). */
  value: string | null;
  onChange: (value: string | null) => void;
  min?: string;
  max?: string;
}

/**
 * The date field of the browser: on a phone its own wheel, with the day in the right order (COMPONENTS 2).
 * It fills its cell; the form chooses the columns, such as `grid gap-4 sm:grid-cols-2` for Van and Tot en met.
 */
export function DateInput({ name, value, onChange, min, max }: DateInputProps) {
  const field = useField();
  return (
    <input
      id={field?.inputId}
      name={name}
      type="date"
      value={value ?? ""}
      min={min}
      max={max}
      onChange={(event) =>
        onChange(event.target.value === "" ? null : event.target.value)
      }
      readOnly={field?.locked}
      aria-invalid={field?.invalid || undefined}
      aria-describedby={field?.describedBy}
      className={cx(inputClass, "h-10 min-w-0 px-3 tabular-nums")}
    />
  );
}
