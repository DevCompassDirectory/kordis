import type { ReactNode } from "react";
import { cx, focusRing } from "./focus";
import { useField } from "./Field";

export interface CheckboxProps {
  name: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** The label of the box, next to it. */
  children: ReactNode;
}

export function Checkbox({ name, checked, onChange, children }: CheckboxProps) {
  const field = useField();
  return (
    <label className="flex cursor-pointer items-start gap-2.5 text-[14px] leading-[22px] has-disabled:cursor-not-allowed">
      <input
        type="checkbox"
        id={field?.inputId}
        name={name}
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        disabled={field?.locked}
        aria-invalid={field?.invalid || undefined}
        aria-describedby={field?.describedBy}
        className={cx(
          "mt-[3px] size-4 flex-none accent-interactive",
          focusRing,
        )}
      />
      <span>{children}</span>
    </label>
  );
}
