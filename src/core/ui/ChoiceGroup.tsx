import { useId } from "react";
import { cx, focusWithinRing } from "./focus";
import { useField } from "./Field";

export interface ChoiceGroupProps<T> {
  name: string;
  value: T | null;
  onChange: (value: T) => void;
  options: Array<{ value: T; label: string; description?: string }>;
  /** Named by a heading instead of a Field: the id of that heading. */
  labelledBy?: string;
}

/**
 * Radio buttons in a group named by its Field. The arrow keys move between the options,
 * as in every browser (KORDIS-DESIGN 4.5).
 */
export function ChoiceGroup<T>({
  name,
  value,
  onChange,
  options,
  labelledBy,
}: ChoiceGroupProps<T>) {
  const field = useField();
  const id = useId();
  return (
    <div
      role="radiogroup"
      id={field?.inputId}
      aria-labelledby={field?.labelId ?? labelledBy}
      aria-describedby={field?.describedBy}
      aria-invalid={field?.invalid || undefined}
      className="flex flex-col gap-2"
    >
      {options.map((option, index) => {
        const noteId = option.description ? `${id}${index}` : undefined;
        return (
          <label
            key={index}
            className={cx(
              "flex cursor-pointer items-start gap-2.5 rounded-md border border-border-subtle bg-surface px-3 py-2.5",
              "hover:border-border-default hover:bg-surface-sunken",
              "has-checked:border-interactive has-checked:bg-interactive-subtle",
              "has-disabled:cursor-not-allowed has-disabled:opacity-60",
              focusWithinRing,
            )}
          >
            <input
              type="radio"
              name={name}
              checked={Object.is(option.value, value)}
              onChange={() => onChange(option.value)}
              disabled={field?.locked}
              aria-describedby={noteId}
              className="mt-[3px] size-4 flex-none accent-interactive outline-none"
            />
            <span className="text-[14px] leading-[22px]">
              {option.label}
              {option.description && (
                <span
                  id={noteId}
                  className="block text-[12px] leading-4 text-text-muted"
                >
                  {option.description}
                </span>
              )}
            </span>
          </label>
        );
      })}
    </div>
  );
}
