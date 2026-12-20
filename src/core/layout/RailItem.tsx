import type { ReactNode } from "react";
import { Link } from "react-router";
import { cx, focusRing } from "~/core/ui";

export interface RailItemProps {
  label: string;
  icon: ReactNode;
  href: string;
  active?: boolean;
  /** A count, as a number: never a bubble (DESIGN 5.4). */
  count?: number;
  /** Only then does the count stand out: a term has passed. */
  overdue?: boolean;
  /** Set by the rail. Collapsed shows only the icon, with the name as a tooltip. */
  collapsed?: boolean;
}

/** A part of the rail (COMPONENTS 5.4, DESIGN 5). Below 640 pixels the rail is always collapsed. */
export function RailItem({ label, icon, href, active = false, count, overdue = false, collapsed = false }: RailItemProps) {
  const counted = typeof count === "number" && count > 0;
  return (
    <Link
      to={href}
      aria-current={active ? "page" : undefined}
      data-rail-item=""
      className={cx(
        "group relative flex items-center gap-2.5 rounded-sm px-2 py-[7px] text-[13px] leading-5 no-underline",
        collapsed ? "justify-center" : "max-sm:justify-center",
        active
          ? "bg-interactive-subtle font-medium text-interactive-hover dark:text-interactive"
          : "text-text-secondary hover:bg-surface-sunken hover:text-text-primary",
        focusRing,
      )}
    >
      <span aria-hidden="true" className="grid size-4 flex-none place-items-center [&_svg]:size-4">
        {icon}
      </span>
      <span className={collapsed ? "sr-only" : "max-sm:sr-only"}>{label}</span>
      {counted && (
        <span
          className={cx(
            "ml-auto text-[11px] tabular-nums",
            overdue ? "font-semibold text-alert-fg" : "text-text-muted",
            collapsed ? "sr-only" : "max-sm:sr-only",
          )}
        >
          {count}
        </span>
      )}
      <span
        aria-hidden="true"
        className={cx(
          "pointer-events-none absolute top-1/2 left-full z-30 ml-2 hidden -translate-y-1/2 rounded-sm bg-text-primary px-2 py-1 text-[12px] whitespace-nowrap text-surface",
          collapsed ? "group-hover:block group-focus-visible:block" : "max-sm:group-hover:block max-sm:group-focus-visible:block",
        )}
      >
        {label}
        {counted ? ` (${count})` : ""}
      </span>
    </Link>
  );
}
