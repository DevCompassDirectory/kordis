import { PanelLeft } from "lucide-react";
import type { ReactNode } from "react";
import { useText } from "~/core/i18n/useText";
import { cx, focusRing } from "~/core/ui";
import { useShell } from "./shell";

export interface TopBarProps {
  /** The part of the menu you are in: its name stands in the bar when the page sets no title of its own. */
  section?: { label: string; href: string };
  /** The bell, from the module notifications. */
  bell?: ReactNode;
  /** The menu of your account. */
  account?: ReactNode;
}

/**
 * The bar above the page in E (O.39, DESIGN 5.4 and 11.1): 56 high on the ground, a line below. On the left the button
 * for the menu, then the name of the page (the project name on a project); on the right the bell and your account.
 * No path: the breadcrumb stands in the page (O.40). It never moves the page below it.
 */
export function TopBar({ section, bell, account }: TopBarProps) {
  const text = useText();
  const shell = useShell();
  const name = shell?.title || section?.label || null;
  return (
    <div data-top-bar="" className="sticky top-0 z-20 flex h-14 flex-none items-center gap-3 border-b border-border-subtle bg-surface-ground px-[18px] sm:px-8">
      {shell && (
        <>
          <button
            type="button"
            onClick={() => shell.setMenuOpen(true)}
            aria-label={text("app.top.menuOpen")}
            aria-expanded={shell.menuOpen}
            className={cx(railButton, "md:hidden")}
          >
            <PanelLeft aria-hidden="true" className="size-4" strokeWidth={1.6} />
          </button>
          <button
            type="button"
            onClick={shell.toggleCollapsed}
            aria-label={text(shell.collapsed ? "app.nav.expand" : "app.nav.collapse")}
            aria-expanded={!shell.collapsed}
            data-rail-toggle=""
            className={cx(railButton, "max-md:hidden")}
          >
            <PanelLeft aria-hidden="true" className="size-4" strokeWidth={1.6} />
          </button>
        </>
      )}
      <p data-top-name="" className="m-0 min-w-0 flex-1 truncate text-[14px] leading-5 font-semibold text-text-primary">
        {name}
      </p>
      <div className="flex flex-none items-center gap-2">
        {bell}
        {account}
      </div>
    </div>
  );
}

const railButton = cx(
  "grid size-[30px] flex-none cursor-pointer place-items-center rounded-md border border-border-subtle bg-surface text-text-secondary hover:border-interactive hover:text-interactive",
  focusRing,
);
