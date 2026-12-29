import { useId } from "react";
import { cx, focusRing } from "./focus";

export interface SwitchProps {
  name: string;
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  /**
   * The label is there for a screen reader only, for a Switch whose name already stands beside it, such as
   * the title of a SettingsBlock. The switch stays named by it (aria-labelledby).
   */
  hideLabel?: boolean;
}

/**
 * On or off, for something that takes effect at once. A button with role switch, so Space and Enter
 * work; the label beside it is clickable. Off is grey, on is the brand colour, never green. A hidden
 * field carries the value in a form.
 */
export function Switch({
  name,
  checked,
  onChange,
  label,
  hideLabel = false,
}: SwitchProps) {
  const labelId = useId();
  return (
    <div className={cx("inline-flex items-center", !hideLabel && "gap-3")}>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={labelId}
        onClick={() => onChange(!checked)}
        className={cx(
          "relative inline-flex h-6 w-10 shrink-0 items-center rounded-full border transition-colors",
          checked
            ? "border-interactive bg-interactive"
            : "border-border-strong bg-surface-sunken",
          focusRing,
        )}
      >
        <span
          aria-hidden="true"
          className={cx(
            "inline-block size-4 rounded-full shadow-pick transition-transform motion-reduce:transition-none",
            checked
              ? "translate-x-[19px] bg-on-interactive"
              : "translate-x-[3px] bg-text-muted",
          )}
        />
      </button>
      {hideLabel ? (
        <span id={labelId} className="sr-only">
          {label}
        </span>
      ) : (
        <span
          id={labelId}
          onClick={() => onChange(!checked)}
          className="cursor-pointer text-[14px] leading-[22px] select-none"
        >
          {label}
        </span>
      )}
      <input type="hidden" name={name} value={checked ? "true" : "false"} />
    </div>
  );
}
