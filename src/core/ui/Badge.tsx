import { cx } from "./focus";

export interface BadgeProps {
  count: number;
  /** What the number means, for a screen reader, such as 3 ongelezen. */
  label?: string;
  className?: string;
}

/**
 * A counter in a small pink dot, dark enough for 4.5:1, as in the menu (KORDIS-DESIGN 5.4). Never red: red is only for a term
 * that has passed. Shows nothing at zero; above 99 it shows 99+.
 */
export function Badge({ count, label, className }: BadgeProps) {
  if (count <= 0) return null;
  return (
    <span
      aria-label={label}
      className={cx(
        "inline-grid h-[18px] min-w-[18px] flex-none place-items-center rounded-full bg-accent-pink-fg px-1.5 text-[11px] leading-none font-semibold text-surface tabular-nums",
        className,
      )}
    >
      {count > 99 ? "99+" : count}
    </span>
  );
}
