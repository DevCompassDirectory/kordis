import { X } from "lucide-react";
import type { ReactNode } from "react";
import { useText } from "~/core/i18n/useText";
import { cx, focusRing } from "~/core/ui";
import { RailItem, type RailItemProps } from "./RailItem";
import { useShell } from "./shell";

export interface RailProps {
  /** Where the company block leads when there is nothing to switch to: the start of the company. */
  home: string;
  /** The company block at the top (PartySwitcher). The admin has none. */
  switcher: ReactNode;
  groups: Array<{ key: string; label?: string; items: RailItemProps[] }>;
  /** At the bottom: Help, Instellingen and, for the admin of Kordis, Beheer. */
  footer: RailItemProps[];
  /** For the catalog. In the app the shell keeps it (kordis-rail). */
  collapsed?: boolean;
  /** The name of the menu for a screen reader. The app by default; the admin has its own. */
  navLabel?: string;
}

/**
 * The menu of the app in E (O.38, COMPONENTS 5.4, DESIGN 5.4): 232 wide on the ground of the side, a tint darker
 * than the page, without a shadow. From 960 it can be collapsed to 64, with only the icons; below 960 AppFrame shows
 * it as a panel of 280 from the left, always open, with Menu sluiten next to the company block.
 */
export function Rail({ switcher, groups, footer, collapsed: given, navLabel }: RailProps) {
  const text = useText();
  const shell = useShell();
  const collapsed = given ?? shell?.collapsed ?? false;
  // Collapsed only from 960; in the panel below 960 the menu is always open.
  const hideMini = collapsed ? "md:sr-only" : "";
  return (
    <aside
      data-rail={collapsed ? "collapsed" : "open"}
      className={cx(
        "sticky top-0 flex h-dvh flex-none flex-col overflow-y-auto overscroll-contain border-r border-border-subtle bg-surface-side px-3 py-4",
        "w-[min(280px,86vw)]",
        collapsed ? "md:w-16 md:px-2" : "md:w-[232px]",
      )}
    >
      {(switcher || shell) && (
        <div className="relative mb-3.5 flex items-start gap-1">
          <div className="min-w-0 flex-1">{switcher}</div>
          {shell && (
            <button
              type="button"
              onClick={() => shell.setMenuOpen(false)}
              aria-label={text("app.top.menuClose")}
              className={cx(
                "grid size-8 flex-none place-items-center rounded-md text-text-secondary hover:bg-surface-side-hover hover:text-text-primary md:hidden",
                focusRing,
              )}
            >
              <X aria-hidden="true" className="size-4" strokeWidth={1.6} />
            </button>
          )}
        </div>
      )}
      <nav aria-label={navLabel ?? text("app.nav.label")} className="flex flex-1 flex-col">
        {groups.map((group, index) => (
          <div key={group.key} role="group" aria-label={group.label} className="flex flex-col gap-0.5">
            {group.label && (
              <div aria-hidden="true" className={cx("px-2.5 pt-4 pb-1.5 text-[12px] leading-4 font-medium text-text-muted", hideMini)}>
                {group.label}
              </div>
            )}
            {/* Collapsed, a line stands in place of the heading. */}
            {collapsed && index > 0 && <div aria-hidden="true" className="mx-2 my-2.5 hidden h-px bg-border-subtle md:block" />}
            {group.items.map((item) => (
              <RailItem key={item.href} {...item} collapsed={collapsed} />
            ))}
          </div>
        ))}
        {footer.length > 0 && (
          <div className="mt-auto flex flex-col gap-0.5 pt-4">
            {footer.map((item) => (
              <RailItem key={item.href} {...item} collapsed={collapsed} />
            ))}
          </div>
        )}
      </nav>
    </aside>
  );
}
