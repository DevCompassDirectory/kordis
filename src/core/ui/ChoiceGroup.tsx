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
  /** Row: a few short options as buttons side by side (KORDIS-DESIGN 11.7). Options with a description stay a list. */
  layout?: "list" | "row";
  /** A list in two columns from sm on, for four or more short options such as Verblijf. Default: one. */
  columns?: 1 | 2;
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
  layout = "list",
  columns = 1,
}: ChoiceGroupProps<T>) {
  const row = layout === "row";
  const field = useField();
  const id = useId();
  return (
    <div
      role="radiogroup"
      id={field?.inputId}
      aria-labelledby={field?.labelId ?? labelledBy}
      aria-describedby={field?.describedBy}
      aria-invalid={field?.invalid || undefined}
      className={
        row
          ? "inline-flex max-w-full flex-wrap gap-0.5 self-start rounded-md border border-border-subtle bg-surface-sunken p-0.5"
          : columns === 2
            ? "grid gap-2 sm:grid-cols-2"
            : "flex flex-col gap-2"
      }
    >
      {options.map((option, index) => {
        const noteId = option.description ? `${id}${index}` : undefined;
        return (
          <label
            key={index}
            className={cx(
              row
                ? "flex flex-auto cursor-pointer items-center justify-center rounded-sm border border-transparent px-2.5 py-1 text-text-secondary hover:text-text-primary has-checked:border-interactive has-checked:bg-surface has-checked:text-interactive has-checked:shadow-pick"
                : "flex cursor-pointer items-start gap-2.5 rounded-md border border-border-subtle bg-surface px-3 py-2.5 hover:border-border-default hover:bg-surface-sunken has-checked:border-interactive has-checked:bg-interactive-subtle",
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
              className={
                row
                  ? "sr-only"
                  : "mt-[3px] size-4 flex-none accent-interactive outline-none"
              }
            />
            <span
              className={
                row
                  ? "text-[13px] leading-5 font-medium whitespace-nowrap"
                  : "text-[14px] leading-[22px]"
              }
            >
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
