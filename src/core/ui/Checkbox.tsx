import { type ReactNode, useEffect, useRef } from "react";
import { cx, focusRing } from "./focus";
import { useField } from "./Field";

export interface CheckboxProps {
  name: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** The label of the box, next to it. */
  children: ReactNode;
  /** It cannot be ticked now, such as when as many are chosen as there are open places (U.9e). */
  disabled?: boolean;
  /** A half tick: some of a group are chosen, such as In een groep zetten in Netwerk (O.7). */
  indeterminate?: boolean;
}

export function Checkbox({ name, checked, onChange, children, disabled = false, indeterminate = false }: CheckboxProps) {
  const field = useField();
  const box = useRef<HTMLInputElement>(null);
  // A half tick has no attribute in HTML: it is a property of the element, set here.
  useEffect(() => {
    if (box.current) box.current.indeterminate = indeterminate;
  }, [indeterminate]);
  return (
    <label className="flex cursor-pointer items-start gap-2.5 text-[14px] leading-[22px] has-disabled:cursor-not-allowed">
      <input
        ref={box}
        type="checkbox"
        id={field?.inputId}
        name={name}
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        disabled={field?.locked || disabled}
        aria-invalid={field?.invalid || undefined}
        aria-describedby={field?.describedBy}
        aria-checked={indeterminate ? "mixed" : undefined}
        className={cx(
          "mt-[3px] size-4 flex-none accent-interactive disabled:opacity-45",
          focusRing,
        )}
      />
      <span>{children}</span>
    </label>
  );
}
