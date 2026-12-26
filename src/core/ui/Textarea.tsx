import { cx } from "./focus";
import { useField } from "./Field";
import { inputClass } from "./inputStyle";

export interface TextareaProps {
  name: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
}

export function Textarea({ name, value, onChange, rows = 4 }: TextareaProps) {
  const field = useField();
  return (
    <textarea
      id={field?.inputId}
      name={name}
      rows={rows}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      readOnly={field?.locked}
      aria-invalid={field?.invalid || undefined}
      aria-describedby={field?.describedBy}
      className={cx(
        inputClass,
        "min-h-[88px] resize-y px-3 py-2.5 leading-[22px]",
      )}
    />
  );
}
