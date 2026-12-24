import { cx } from "./focus";
import { useField } from "./Field";
import { inputClass } from "./inputStyle";

export interface TimeInputProps {
  name: string;
  /** A time of day, 24 hours, such as 08:00; empty is none. */
  value: string;
  onChange: (value: string) => void;
}

/** The time field of the browser, in hours and minutes (KORDIS-DESIGN 8.3: 24 hours). */
export function TimeInput({ name, value, onChange }: TimeInputProps) {
  const field = useField();
  return (
    <input
      id={field?.inputId}
      name={name}
      type="time"
      step={300}
      value={value}
      onChange={(event) => onChange(event.target.value.slice(0, 5))}
      readOnly={field?.locked}
      aria-invalid={field?.invalid || undefined}
      aria-describedby={field?.describedBy}
      className={cx(inputClass, "h-10 max-w-[140px] px-3 tabular-nums")}
    />
  );
}
