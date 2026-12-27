import { cx } from "./focus";
import { useField } from "./Field";
import { inputClass } from "./inputStyle";

export interface TextareaProps {
  name: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  /** One line that grows with the text, up to six, over the full width: the field of a chat (27-12). */
  compact?: boolean;
}

export function Textarea({
  name,
  value,
  onChange,
  rows = 4,
  compact = false,
}: TextareaProps) {
  const field = useField();
  return (
    <textarea
      id={field?.inputId}
      name={name}
      rows={compact ? Math.min(6, Math.max(1, value.split("\n").length)) : rows}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      readOnly={field?.locked}
      aria-invalid={field?.invalid || undefined}
      aria-describedby={field?.describedBy}
      className={cx(
        inputClass,
        compact
          ? "block w-full resize-none px-3 py-2.5 leading-[22px]"
          : "min-h-[88px] resize-y px-3 py-2.5 leading-[22px]",
      )}
    />
  );
}
