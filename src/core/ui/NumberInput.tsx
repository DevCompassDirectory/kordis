import { useId, useState } from "react";
import { useText } from "~/core/i18n/useText";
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
 * arrow down change the number by one step, within min and max; an empty field starts from min, or nought. The
 * two arrows on the right of the field do the same with a click.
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
  const text = useText();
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
  const current = parseNumber(typed, step);
  function move(direction: 1 | -1) {
    if (field?.locked) return;
    const next = stepNumber(current, direction, { min, max, step });
    setTyped(shown(next));
    setSeen(next);
    onChange(next);
  }
  const locked = Boolean(field?.locked);
  const arrow = (direction: 1 | -1) => {
    const atEnd =
      current !== null &&
      (direction === 1
        ? max !== undefined && current >= max
        : min !== undefined && current <= min);
    return (
      <button
        type="button"
        tabIndex={-1}
        aria-label={text(
          direction === 1 ? "common.field.number.up" : "common.field.number.down",
        )}
        disabled={locked || atEnd}
        // The field keeps its focus, so typing goes on after a click.
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => move(direction)}
        className="flex h-[17px] w-6 items-center justify-center rounded-[4px] text-text-muted transition-colors hover:bg-surface-sunken hover:text-text-primary disabled:pointer-events-none disabled:opacity-40"
      >
        <svg aria-hidden="true" viewBox="0 0 12 12" className="size-3">
          <path
            d={direction === 1 ? "M2.5 7.5 6 4l3.5 3.5" : "M2.5 4.5 6 8l3.5-3.5"}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        </svg>
      </button>
    );
  };
  return (
    <div
      className={
        beside ? "flex items-center gap-2" : "relative flex items-center"
      }
    >
      <div
        className={
          beside
            ? "relative flex w-24 flex-none items-center"
            : "relative flex min-w-0 flex-1 items-center"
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
          if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
          event.preventDefault();
          move(event.key === "ArrowUp" ? 1 : -1);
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
          beside ? "w-full" : "min-w-0",
          suffix && !beside ? "pr-[76px]" : "pr-9",
        )}
      />
      {!locked && (
        <span className="absolute top-1/2 right-1.5 flex -translate-y-1/2 flex-col">
          {arrow(1)}
          {arrow(-1)}
        </span>
      )}
      </div>
      {suffix && (
        <span
          id={suffixId}
          className={
            beside
              ? "min-w-0 text-[14px] leading-5 text-text-secondary"
              : "pointer-events-none absolute right-10 text-[14px] text-text-secondary"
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
