import { useId, useState } from "react";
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
  /**
   * Words after the number, such as %, dagen or procent van de prijs per uur. Up to three characters
   * (%, km, uur) it stands in the field, on the right; a longer one stands beside a narrow field, so it
   * never covers the number and never reads as a placeholder.
   */
  suffix?: string;
}

/** Up to this many characters a suffix fits in the field without covering the number. */
const insideLength = 3;

/**
 * Whole numbers, or with a comma when step is below one. An empty field is null (COMPONENTS 2). Arrow up and
 * arrow down change the number by one step, within min and max; an empty field starts from min, or nought.
 * The field fills its cell; with a long suffix the field is narrow and the words fill the rest.
 */
export function NumberInput({
  name,
  value,
  onChange,
  min,
  max,
  step = 1,
  suffix,
}: NumberInputProps) {
  const field = useField();
  const suffixId = useId();
  const beside = suffix !== undefined && suffix.length > insideLength;
  const shown = (v: number | null) =>
    v === null ? "" : String(v).replace(".", ",");
  const [typed, setTyped] = useState(shown(value));
  const [seen, setSeen] = useState(value);
  // A new value from outside replaces what was typed, unless it is what was typed (React: adjusting state while rendering).
  if (value !== seen) {
    setSeen(value);
    if (parseNumber(typed, step) !== value) setTyped(shown(value));
  }
  return (
    <div
      className={
        beside ? "flex items-center gap-2" : "relative flex items-center"
      }
    >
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
          if (
            (event.key !== "ArrowUp" && event.key !== "ArrowDown") ||
            field?.locked
          )
            return;
          event.preventDefault();
          const next = stepNumber(
            parseNumber(typed, step),
            event.key === "ArrowUp" ? 1 : -1,
            { min, max, step },
          );
          setTyped(shown(next));
          setSeen(next);
          onChange(next);
        }}
        aria-valuemin={min}
        aria-valuemax={max}
        readOnly={field?.locked}
        aria-invalid={field?.invalid || undefined}
        aria-describedby={
          [field?.describedBy, suffix && suffixId].filter(Boolean).join(" ") ||
          undefined
        }
        className={cx(
          inputClass,
          "h-10 px-3 tabular-nums",
          beside ? "max-w-24 flex-none" : "min-w-0",
          suffix && !beside && "pr-12",
        )}
      />
      {suffix && (
        <span
          id={suffixId}
          className={
            beside
              ? "min-w-0 text-[14px] leading-5 text-text-secondary"
              : "pointer-events-none absolute right-3 text-[14px] text-text-secondary"
          }
        >
          {suffix}
        </span>
      )}
    </div>
  );
}

/** One step up or down from a number, within min and max. Nothing yet starts from min, or nought. */
export function stepNumber(
  current: number | null,
  direction: 1 | -1,
  { min, max, step = 1 }: { min?: number; max?: number; step?: number },
): number {
  const start = current ?? min ?? 0;
  const decimals = step < 1 ? (String(step).split(".")[1]?.length ?? 0) : 0;
  let next = Number(
    (current === null ? start : start + direction * step).toFixed(decimals),
  );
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
