import { cx } from "./focus";
import { useField } from "./Field";
import { inputClass } from "./inputStyle";

export interface SelectProps<T> {
  name: string;
  value: T | null;
  onChange: (value: T) => void;
  options: Array<{ value: T; label: string; group?: string }>;
  /** Small, for a bar above a list such as Alle rollen (D.7b). */
  size?: "md" | "sm";
  /** The name for a screen reader when there is no Field with a label around it. */
  label?: string;
}

/** A native select, so the keyboard and a screen reader work without our own code. */
export function Select<T>({
  name,
  value,
  onChange,
  options,
  size = "md",
  label,
}: SelectProps<T>) {
  const field = useField();
  const selected = options.findIndex((option) =>
    Object.is(option.value, value),
  );
  const groups: Array<{
    group?: string;
    items: Array<{ index: number; label: string }>;
  }> = [];
  options.forEach((option, index) => {
    const last = groups.at(-1);
    if (last && last.group === option.group)
      last.items.push({ index, label: option.label });
    else
      groups.push({
        group: option.group,
        items: [{ index, label: option.label }],
      });
  });
  const renderItems = (items: Array<{ index: number; label: string }>) =>
    items.map((item) => (
      <option key={item.index} value={item.index}>
        {item.label}
      </option>
    ));

  return (
    <div className="relative min-w-0">
      <select
        id={field?.inputId}
        name={name}
        value={selected === -1 ? "" : String(selected)}
        onChange={(event) => {
          const option = options[Number(event.target.value)];
          if (option) onChange(option.value);
        }}
        disabled={field?.locked}
        aria-invalid={field?.invalid || undefined}
        aria-describedby={field?.describedBy}
        aria-label={field ? undefined : label}
        className={cx(
          inputClass,
          size === "sm"
            ? "h-[34px] cursor-pointer appearance-none pr-[30px] pl-2.5 text-[13px]"
            : "h-10 cursor-pointer appearance-none pr-[34px] pl-3",
        )}
      >
        {selected === -1 && <option value="" disabled hidden />}
        {groups.map((group, index) =>
          group.group ? (
            <optgroup key={index} label={group.group}>
              {renderItems(group.items)}
            </optgroup>
          ) : (
            renderItems(group.items)
          ),
        )}
      </select>
      <svg
        aria-hidden="true"
        viewBox="0 0 12 12"
        className="pointer-events-none absolute top-1/2 right-[13px] size-3 -translate-y-1/2 text-text-muted"
      >
        <path
          d="M2.5 4.5 6 8l3.5-3.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        />
      </svg>
    </div>
  );
}
