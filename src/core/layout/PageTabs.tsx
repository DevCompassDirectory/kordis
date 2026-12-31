import type { ReactNode } from "react";
import { Link, useLocation } from "react-router";
import { Badge, cx, focusRing } from "~/core/ui";
import { useTabOverflow } from "~/core/ui/Tabs";

export interface PageTabsProps {
  /** A tab is a route, not a parameter (COMPONENTS 5.2): each has its own address. */
  tabs: Array<{
    key: string;
    label: string;
    /** A number in a small purple dot; nothing at zero. */
    count?: number;
    /** What the number means, for a screen reader, such as 6 open plekken. */
    countLabel?: string;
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

/** The tabs under the title of a page: links, the current one a white block with a purple line (O.46). */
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
          "relative flex min-w-0 flex-1 gap-1.5 overflow-x-auto overflow-y-hidden [scrollbar-width:none]",
          fade,
        )}
      >
        {tabs.map((tab) => {
          const isActive = current === undefined ? pathname.replace(/\/$/, "") === tab.href : current === tab.key;
          return (
            <span key={tab.key} className="flex flex-none items-stretch gap-1.5">
              {tab.separated && <span aria-hidden="true" className="mx-1.5 my-2.5 w-px bg-border-subtle" />}
              <Link
                to={tab.href}
                aria-current={isActive ? "page" : undefined}
                className={cx(
                  "flex items-center gap-1.5 border border-b-2 px-2.5 py-[7px] text-[14.5px] leading-[21px] whitespace-nowrap no-underline",
                  isActive
                    ? "border-border-subtle border-b-interactive bg-surface font-semibold text-text-primary"
                    : "rounded-t-md border-transparent text-text-secondary hover:bg-surface-sunken hover:text-text-primary",
                  focusRing,
                )}
              >
                {tab.label}
                <Badge count={tab.count ?? 0} label={tab.countLabel} />
              </Link>
            </span>
          );
        })}
      </nav>
      {end && (
        <div className="flex flex-none items-center gap-2 pl-4">{end}</div>
      )}
    </div>
  );
}
