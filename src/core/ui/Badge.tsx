import { cx } from "./focus";

export interface BadgeProps {
  count: number;
  /** What the number means, for a screen reader, such as 3 ongelezen. */
  label?: string;
  /** Soft is a number in soft purple for a count that asks nothing, such as the counter of a tab. */
  variant?: "solid" | "soft";
  className?: string;
}

/**
 * A counter in a small purple dot with white text, as in the menu of E (KORDIS-DESIGN 5.4, O.6). Never red: red is
 * only for a term that has passed. Shows nothing at zero; above 99 it shows 99+.
 */
export function Badge({ count, label, variant = "solid", className }: BadgeProps) {
  if (count <= 0) return null;
  return (
    <span
      aria-label={label}
      className={cx(
        "inline-grid h-[18px] min-w-[18px] flex-none place-items-center rounded-full px-1.5 text-[11px] leading-none font-semibold tabular-nums",
        variant === "solid" ? "bg-interactive text-on-interactive" : "bg-interactive-subtle text-interactive",
        className,
      )}
    >
      {count > 99 ? "99+" : count}
    </span>
  );
}
