import { NavLink } from "react-router";
import { cx, focusRing } from "~/core/ui";

export interface PageTabsProps {
  /** A tab is a route, not a parameter (COMPONENTS 5.2): each has its own address. */
  tabs: Array<{ key: string; label: string; count?: number; href: string }>;
  label: string;
}

/** The tabs under the title of a page: links, the current one marked. */
export function PageTabs({ tabs, label }: PageTabsProps) {
  return (
    <nav aria-label={label} className="-mb-px flex gap-5 overflow-x-auto border-b border-border-subtle">
      {tabs.map((tab) => (
        <NavLink
          key={tab.key}
          to={tab.href}
          end
          className={({ isActive }) =>
            cx(
              "flex items-center gap-1.5 border-b-2 py-2.5 text-[14px] leading-5 whitespace-nowrap no-underline",
              isActive ? "border-interactive font-medium text-text-primary" : "border-transparent text-text-secondary hover:text-text-primary",
              focusRing,
            )
          }
        >
          {tab.label}
          {typeof tab.count === "number" && <span className="text-[12px] text-text-muted tabular-nums">{tab.count}</span>}
        </NavLink>
      ))}
    </nav>
  );
}
