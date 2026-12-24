import { useState } from "react";
import { cx } from "./focus";
import { useField } from "./Field";
import { inputClass } from "./inputStyle";

export interface NumberInputProps {
  name: string;
  value: number | null;
  onChange: (value: number | null) => void;
  min?: number;
  max?: number;
  step?: number;
  /** A word after the number, such as dagen or km. */
  suffix?: string;
}

/**
 * Whole numbers, or with a comma when step is below one. An empty field is null (COMPONENTS 2). Arrow up and
 * arrow down change the number by one step, within min and max; an empty field starts from min, or nought.
 */
export function NumberInput({ name, value, onChange, min, max, step = 1, suffix }: NumberInputProps) {
  const field = useField();
  const shown = (v: number | null) => (v === null ? "" : String(v).replace(".", ","));
  const [typed, setTyped] = useState(shown(value));
  const [seen, setSeen] = useState(value);
  // A new value from outside replaces what was typed, unless it is what was typed (React: adjusting state while rendering).
  if (value !== seen) {
    setSeen(value);
    if (parseNumber(typed, step) !== value) setTyped(shown(value));
  }
  return (
    <div className="relative flex max-w-[200px] items-center">
      <input
        id={field?.inputId}
        name={name}
        type="text"
        inputMode={step < 1 ? "decimal" : "numeric"}
        value={typed}
        onChange={(event) => {
          setTyped(event.target.value);
          const next = parseNumber(event.target.value, step);
          setSeen(next);
          onChange(next);
        }}
        onKeyDown={(event) => {
          if ((event.key !== "ArrowUp" && event.key !== "ArrowDown") || field?.locked) return;
          event.preventDefault();
          const next = stepNumber(parseNumber(typed, step), event.key === "ArrowUp" ? 1 : -1, { min, max, step });
          setTyped(shown(next));
          setSeen(next);
          onChange(next);
        }}
        aria-valuemin={min}
        aria-valuemax={max}
        readOnly={field?.locked}
        aria-invalid={field?.invalid || undefined}
        aria-describedby={field?.describedBy}
        className={cx(inputClass, "h-10 px-3 tabular-nums", suffix && "pr-14")}
      />
      {suffix && <span className="pointer-events-none absolute right-3 text-[14px] text-text-secondary">{suffix}</span>}
    </div>
  );
}

/** One step up or down from a number, within min and max. Nothing yet starts from min, or nought. */
export function stepNumber(current: number | null, direction: 1 | -1, { min, max, step = 1 }: { min?: number; max?: number; step?: number }): number {
  const start = current ?? min ?? 0;
  const decimals = step < 1 ? (String(step).split(".")[1]?.length ?? 0) : 0;
  let next = Number((current === null ? start : start + direction * step).toFixed(decimals));
  if (min !== undefined && next < min) next = min;
  if (max !== undefined && next > max) next = max;
  return next;
}

/** "12" or "2,5" to a number; anything else is null. */
export function parseNumber(text: string, step = 1): number | null {
  const clean = text.trim().replace(",", ".");
  if (clean === "") return null;
  const pattern = step < 1 ? /^-?\d+(\.\d+)?$/ : /^-?\d+$/;
  return pattern.test(clean) ? Number(clean) : null;
}
