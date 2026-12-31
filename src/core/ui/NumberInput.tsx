import { useEffect, useId, useRef, useState } from "react";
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
  /**
   * Stepper is a minus, the number and a plus, for a number of people or places (O.7). The arrows on the right
   * are for any other number, such as hours, days or kilometres. An amount gets neither: use AmountInput.
   */
  look?: "arrows" | "stepper";
  /** The height of the stepper: 28 in a row, 32 by default (also in a dialog), 36 in a form. */
  stepperSize?: "row" | "md" | "form";
  /**
   * For a stepper that saves at once, without a form: the value after a pause in clicking, so a series of
   * clicks is one change and one call (ARCHITECTUUR 3.146).
   */
  onCommit?: (value: number | null) => void;
}

/** The pause after the last click before a stepper reports its value (ARCHITECTUUR 3.146). */
export const commitPause = 400;

const stepperHeights = { row: "h-7", md: "h-8", form: "h-9" };

/** Up to this many characters a suffix fits in the field without covering the number. */
const insideLength = 3;

/**
 * Whole numbers, or with a comma when step is below one. An empty field is null (COMPONENTS 2). Arrow up and
 * arrow down change the number by one step, within min and max; an empty field starts from min, or nought. The
 * two arrows on the right of the field do the same with a click.
 * The field fills its cell; with a long suffix the field is narrow and the words fill the rest.
 * Look stepper is the minus, the number and the plus of the proef (O.7), with the same rules for an empty field.
 */
export function NumberInput({
  name,
  value,
  onChange,
  min,
  max,
  step = 1,
  suffix,
  look = "arrows",
  stepperSize = "md",
  onCommit,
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
  const pending = useRef<{ timer: ReturnType<typeof setTimeout>; send: () => void } | null>(null);
  // Leaving the page within the pause still saves the last number.
  useEffect(() => () => {
    if (!pending.current) return;
    clearTimeout(pending.current.timer);
    pending.current.send();
    pending.current = null;
  }, []);
  function report(next: number | null) {
    onChange(next);
    if (!onCommit) return;
    if (pending.current) clearTimeout(pending.current.timer);
    const send = () => onCommit(next);
    pending.current = {
      send,
      timer: setTimeout(() => {
        pending.current = null;
        send();
      }, commitPause),
    };
  }
  function move(direction: 1 | -1) {
    if (field?.locked) return;
    const next = stepNumber(current, direction, { min, max, step });
    setTyped(shown(next));
    setSeen(next);
    report(next);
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
          direction === 1 ? "common.field.number.more" : "common.field.number.less",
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
  const describedBy =
    [field?.describedBy, suffix && suffixId].filter(Boolean).join(" ") || undefined;

  if (look === "stepper") {
    // Minus is off at min and when empty; plus is off at max. The box has a fixed width, so nothing moves.
    const lessOff = locked || current === null || (min !== undefined && current <= min);
    const moreOff = locked || (current !== null && max !== undefined && current >= max);
    const side = (direction: 1 | -1, off: boolean) => (
      <button
        type="button"
        tabIndex={-1}
        aria-label={text(direction === 1 ? "common.field.number.more" : "common.field.number.less")}
        disabled={off}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => move(direction)}
        className="flex h-full w-7 flex-none cursor-pointer items-center justify-center text-text-secondary transition-colors hover:bg-surface-sunken hover:text-text-primary disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
      >
        <svg aria-hidden="true" viewBox="0 0 12 12" className="size-3">
          <path d={direction === 1 ? "M2 6h8M6 2v8" : "M2 6h8"} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </button>
    );
    return (
      <div className="flex items-center gap-2">
        <div
          data-stepper=""
          className={cx(
            "inline-flex flex-none items-stretch overflow-hidden rounded-[8px] border border-border-subtle bg-surface",
            "has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-1 has-[input:focus-visible]:outline-solid has-[input:focus-visible]:outline-focus-ring",
            stepperHeights[stepperSize],
          )}
        >
          {side(-1, lessOff)}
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
              report(next);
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
            aria-describedby={describedBy}
            className="w-9 min-w-0 border-0 bg-transparent p-0 text-center text-[14px] font-semibold text-text-primary tabular-nums outline-none"
          />
          {side(1, moreOff)}
        </div>
        {suffix && (
          <span id={suffixId} className="min-w-0 text-[13px] leading-5 text-text-muted">
            {suffix}
          </span>
        )}
      </div>
    );
  }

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
          report(next);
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
        aria-describedby={describedBy}
        className={cx(
          inputClass,
          "h-9 px-3 tabular-nums",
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
