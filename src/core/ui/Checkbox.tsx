import type { ReactNode } from "react";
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
}

export function Checkbox({ name, checked, onChange, children, disabled = false }: CheckboxProps) {
  const field = useField();
  return (
    <label className="flex cursor-pointer items-start gap-2.5 text-[14px] leading-[22px] has-disabled:cursor-not-allowed">
      <input
        type="checkbox"
        id={field?.inputId}
        name={name}
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        disabled={field?.locked || disabled}
        aria-invalid={field?.invalid || undefined}
        aria-describedby={field?.describedBy}
        className={cx(
          "mt-[3px] size-4 flex-none accent-interactive disabled:opacity-45",
          focusRing,
        )}
      />
      <span>{children}</span>
    </label>
  );
}
