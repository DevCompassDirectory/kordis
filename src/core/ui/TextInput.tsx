import { Search } from "lucide-react";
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
  /**
   * A search field in the bar above a list, as .searchbox in the proef: a magnifier, 32 high, at least 220 wide,
   * with `placeholder` as the hint and `label` as its name for a screen reader, because there is no Field around it.
   */
  search?: { label: string; placeholder: string };
}

/** There is no placeholder: help stands under the field (COMPONENTS 2). Only a search field in a bar has one. */
export function TextInput({ name, type = "text", autoComplete, value, onChange, onBlur, search }: TextInputProps) {
  const field = useField();
  if (search)
    return (
      <label className="flex h-8 min-w-[220px] items-center gap-2 rounded-md border border-border-default bg-surface px-2.5 text-text-muted focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-solid focus-within:outline-focus-ring hover:border-border-strong">
        <Search aria-hidden="true" className="size-3.5 flex-none" />
        <input
          name={name}
          type="search"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-label={search.label}
          placeholder={search.placeholder}
          className="min-w-0 flex-1 border-0 bg-transparent text-[14px] text-text-primary outline-none placeholder:text-text-muted"
        />
      </label>
    );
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
      className={cx(inputClass, "h-9 px-3")}
    />
  );
}
