import type { ReactNode } from "react";
import { NavLink, useLocation } from "react-router";
import { Badge, cx, focusRing } from "~/core/ui";
import { useTabOverflow } from "~/core/ui/Tabs";

export interface PageTabsProps {
  /** A tab is a route, not a parameter (COMPONENTS 5.2): each has its own address. */
  tabs: Array<{
    key: string;
    label: string;
    count?: number;
    /** What waits for you on this tab. Shows as a pink dot with this name for a screen reader. */
    waiting?: { count: number; label: string };
    /** A thin line before this tab, between two groups such as the steps and Chat (D.7). */
    separated?: boolean;
    href: string;
  }>;
  label: string;
  /** The tab you are on, when its address has deeper pages under it. Without it, the exact address decides. */
  current?: string | null;
  /** Something at the right on the same bottom line, such as a link or a ghost button. */
  end?: ReactNode;
}

/** The tabs under the title of a page: links, the current one marked. */
export function PageTabs({ tabs, label, current, end }: PageTabsProps) {
  const { pathname } = useLocation();
  // When the tabs do not fit, they scroll sideways and the edge that has more fades out, so a tab is never
  // simply cut off (no layout glitches). The tab you are on is scrolled into view.
  const { ref: navRef, fade } = useTabOverflow<HTMLElement>(
    `${current ?? pathname}:${tabs.length}`,
  );
  return (
    // The line runs under the tabs and the end slot together, so it never stops halfway.
    <div className="-mb-px flex items-stretch border-b border-border-subtle">
      <nav
        ref={navRef}
        aria-label={label}
        className={cx(
          "relative flex min-w-0 flex-1 gap-5 overflow-x-auto overflow-y-hidden [scrollbar-width:none]",
          fade,
        )}
      >
        {tabs.map((tab) => (
          <span key={tab.key} className="flex flex-none items-stretch gap-5">
            {tab.separated && (
              <span aria-hidden="true" className="my-3 w-px bg-border-subtle" />
            )}
            <NavLink
              to={tab.href}
              end
              aria-current={
                current === undefined
                  ? undefined
                  : current === tab.key
                    ? "page"
                    : false
              }
              className={({ isActive: exact }) => {
                const isActive =
                  current === undefined ? exact : current === tab.key;
                return cx(
                  "flex items-center gap-1.5 border-b-2 py-2.5 text-[14px] leading-5 whitespace-nowrap no-underline",
                  isActive
                    ? "border-interactive font-medium text-text-primary"
                    : "border-transparent text-text-secondary hover:text-text-primary",
                  focusRing,
                );
              }}
            >
              {tab.label}
              {typeof tab.count === "number" && (
                <span className="text-[12px] text-text-muted tabular-nums">
                  {tab.count}
                </span>
              )}
              {tab.waiting && (
                <Badge count={tab.waiting.count} label={tab.waiting.label} />
              )}
            </NavLink>
          </span>
        ))}
      </nav>
      {end && (
        <div className="flex flex-none items-center gap-2 pl-4">{end}</div>
      )}
    </div>
  );
}
