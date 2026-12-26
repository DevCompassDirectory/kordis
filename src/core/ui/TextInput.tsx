import { cx } from "./focus";
import { useField } from "./Field";
import { inputClass } from "./inputStyle";

export interface TextInputProps {
  name: string;
  type?: "text" | "email" | "password" | "tel";
  autoComplete?: string;
  value: string;
  onChange: (value: string) => void;
  /** Saving when the field is left (H1 5). */
  onBlur?: () => void;
}

/** There is no placeholder: help stands under the field (COMPONENTS 2). */
export function TextInput({
  name,
  type = "text",
  autoComplete,
  value,
  onChange,
  onBlur,
}: TextInputProps) {
  const field = useField();
  return (
    <input
      id={field?.inputId}
      name={name}
      type={type}
      autoComplete={autoComplete}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      onBlur={onBlur}
      readOnly={field?.locked}
      aria-invalid={field?.invalid || undefined}
      aria-describedby={field?.describedBy}
      className={cx(inputClass, "h-10 px-3")}
    />
  );
}
