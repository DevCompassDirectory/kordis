import type { ReactNode } from "react";
import { Link } from "react-router";
import { Badge, cx, focusRing } from "~/core/ui";

export interface RailItemProps {
  label: string;
  icon: ReactNode;
  href: string;
  active?: boolean;
  /** A count, in a purple Badge on the right; collapsed, small at the top right of the icon. */
  count?: number;
  /** What the count says to a screen reader, when the number alone does not say it (messages.count_*). */
  countLabel?: string;
  /** A term has passed: the count turns red. */
  overdue?: boolean;
  /** Set by the rail. Collapsed (from 960) shows only the icon, with the name as a tooltip. */
  collapsed?: boolean;
}

/**
 * A part of the menu in E (O.38, COMPONENTS 5.4): 14.5 in the secondary text, an icon of 16. The active part is
 * white with a line of 1 and no shadow, in dark text of weight 600 with a purple icon.
 */
export function RailItem({ label, icon, href, active = false, count, countLabel, overdue = false, collapsed = false }: RailItemProps) {
  const counted = typeof count === "number" && count > 0;
  const number = overdue ? (
    <span className="inline-grid h-[18px] min-w-[18px] place-items-center rounded-full bg-danger-bg px-1.5 text-[11px] leading-none font-semibold text-alert-fg tabular-nums">
      {count}
    </span>
  ) : (
    <Badge count={count ?? 0} />
  );
  return (
    <Link
      to={href}
      aria-current={active ? "page" : undefined}
      data-rail-item=""
      className={cx(
        "group relative flex items-center gap-2.5 rounded-lg px-2.5 py-[7px] text-[14.5px] leading-5 no-underline",
        collapsed && "md:justify-center md:px-0",
        active
          ? "bg-surface font-semibold text-text-primary shadow-[0_0_0_1px_var(--border-subtle)] [&_[data-rail-icon]]:text-interactive"
          : "text-text-secondary hover:bg-surface-side-hover hover:text-text-primary",
        focusRing,
      )}
    >
      <span data-rail-icon="" aria-hidden="true" className="relative grid size-4 flex-none place-items-center [&_svg]:size-4 [&_svg]:stroke-[1.6]">
        {icon}
        {counted && collapsed && <span className="absolute -top-2 -right-2.5 hidden scale-[0.85] md:block">{number}</span>}
      </span>
      <span className={cx("min-w-0 flex-1 truncate", collapsed && "md:sr-only")}>{label}</span>
      {counted && (
        <span className={cx("ml-auto flex-none", collapsed && "md:sr-only")}>
          <span aria-hidden={countLabel ? true : undefined}>{number}</span>
          {countLabel && <span className="sr-only">{countLabel}</span>}
        </span>
      )}
      <span
        aria-hidden="true"
        className={cx(
          "pointer-events-none absolute top-1/2 left-full z-30 ml-2 hidden -translate-y-1/2 rounded-md bg-text-primary px-2 py-1 text-[12px] font-normal whitespace-nowrap text-surface",
          collapsed && "md:group-hover:block md:group-focus-visible:block",
        )}
      >
        {label}
        {counted ? ` (${count})` : ""}
      </span>
    </Link>
  );
}
