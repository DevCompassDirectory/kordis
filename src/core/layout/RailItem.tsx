import type { ReactNode } from "react";
import { Link } from "react-router";
import { Badge, cx, focusRing } from "~/core/ui";

export interface RailItemProps {
  label: string;
  icon: ReactNode;
  href: string;
  active?: boolean;
  /** A count, in a small pink dot (DESIGN v2 5.4). */
  count?: number;
  /** What the count says to a screen reader, when the number alone does not say it (messages.count_*). */
  countLabel?: string;
  /** A term has passed: the count turns red. */
  overdue?: boolean;
  /** Set by the rail. Collapsed shows only the icon, with the name as a tooltip. */
  collapsed?: boolean;
}

/** A part of the rail (COMPONENTS 5.4, DESIGN 5). The active part is white, with the brand colour. */
export function RailItem({ label, icon, href, active = false, count, countLabel, overdue = false, collapsed = false }: RailItemProps) {
  const counted = typeof count === "number" && count > 0;
  return (
    <Link
      to={href}
      aria-current={active ? "page" : undefined}
      data-rail-item=""
      className={cx(
        "group relative flex items-center gap-2.5 rounded-md px-2 py-[7px] text-[13px] leading-5 no-underline",
        collapsed && "justify-center",
        active
          ? "bg-surface font-semibold text-interactive shadow-sm"
          : "text-text-primary hover:bg-interactive-subtle",
        focusRing,
      )}
    >
      <span aria-hidden="true" className="grid size-4 flex-none place-items-center [&_svg]:size-4">
        {icon}
      </span>
      <span className={collapsed ? "sr-only" : "min-w-0 flex-1 truncate"}>{label}</span>
      {counted && (
        <span className={cx("ml-auto flex-none", collapsed && "sr-only")}>
          <span aria-hidden={countLabel ? true : undefined}>
            {overdue ? (
              <span className="inline-grid h-[18px] min-w-[18px] place-items-center rounded-full bg-danger-bg px-1.5 text-[11px] leading-none font-semibold text-alert-fg tabular-nums">
                {count}
              </span>
            ) : (
              <Badge count={count} />
            )}
          </span>
          {countLabel && <span className="sr-only">{countLabel}</span>}
        </span>
      )}
      <span
        aria-hidden="true"
        className={cx(
          "pointer-events-none absolute top-1/2 left-full z-30 ml-2 hidden -translate-y-1/2 rounded-sm bg-text-primary px-2 py-1 text-[12px] whitespace-nowrap text-surface",
          collapsed && "group-hover:block group-focus-visible:block",
        )}
      >
        {label}
        {counted ? ` (${count})` : ""}
      </span>
    </Link>
  );
}
