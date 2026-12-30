import { type KeyboardEvent, useRef } from "react";
import { cx, focusRing } from "./focus";

export interface YesNoOption<V extends string> {
  value: V;
  label: string;
  /** How a chosen button looks: yes purple, no grey, later lila. */
  tone?: "yes" | "no" | "later";
}

export interface YesNoProps<V extends string> {
  options: Array<YesNoOption<V>>;
  /** The choice, or null when nothing is chosen yet. */
  value: V | null;
  onChange: (value: V) => void;
  /** The id of the text that says what is asked, such as the shift. */
  labelledBy?: string;
  label?: string;
  size?: "md" | "sm";
  disabled?: boolean;
  /** The buttons equally wide; on a phone over the whole line (an inquiry, O.35). */
  block?: boolean;
}

const chosen = {
  yes: "bg-interactive text-on-interactive",
  no: "bg-text-secondary text-text-inverse",
  later: "bg-accent-lila-solid text-on-interactive",
};

/**
 * Ja, Nee and sometimes a third choice as one row of buttons (OMBOUWPLAN Deel A, .yn in the proef). It is a
 * radiogroup: the arrows move the choice, Tab goes in and out at the chosen one.
 */
export function YesNo<V extends string>({ options, value, onChange, labelledBy, label, size = "md", disabled = false, block = false }: YesNoProps<V>) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const current = options.findIndex((o) => o.value === value);
  const tabStop = current === -1 ? 0 : current;

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const step = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next = (index + step + options.length) % options.length;
    const option = options[next];
    if (!option) return;
    onChange(option.value);
    refs.current[next]?.focus();
  }

  return (
    <div
      role="radiogroup"
      aria-labelledby={labelledBy}
      aria-label={labelledBy ? undefined : label}
      data-yes-no=""
      className={cx(
        "max-w-full overflow-hidden rounded-[8px] border border-border-default bg-surface",
        block ? "grid w-full auto-cols-fr grid-flow-col sm:inline-grid sm:w-auto" : "inline-flex",
        size === "md" ? "h-8" : "h-[26px]",
        disabled && "opacity-60",
      )}
    >
      {options.map((option, index) => {
        const on = option.value === value;
        return (
          <button
            key={option.value}
            ref={(element) => {
              refs.current[index] = element;
            }}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={index === tabStop ? 0 : -1}
            disabled={disabled}
            data-tone={option.tone ?? "yes"}
            onClick={() => onChange(option.value)}
            onKeyDown={(event) => onKeyDown(event, index)}
            className={cx(
              "whitespace-nowrap font-medium focus-visible:-outline-offset-2",
              focusRing,
              size === "md" ? "px-3.5 text-[13px]" : "px-2 text-[12px]",
              index > 0 && "border-l border-border-default",
              on ? chosen[option.tone ?? "yes"] : "text-text-secondary hover:bg-surface-sunken",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
