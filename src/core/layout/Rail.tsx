import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import type { ReactNode } from "react";
import { useText } from "~/core/i18n/useText";
import { cx, focusRing, Wordmark } from "~/core/ui";
import { RailItem, type RailItemProps } from "./RailItem";

export interface RailProps {
  /** Where the word Kordis leads: the start of the company. */
  home: string;
  switcher: ReactNode;
  groups: Array<{ key: string; label?: string; items: RailItemProps[] }>;
  footer: RailItemProps[];
  collapsed: boolean;
  onToggle: () => void;
  /** The name of the menu for a screen reader. The app by default; the admin has its own. */
  navLabel?: string;
}

/**
 * The rail of the app (COMPONENTS 5.4, DESIGN 5.4): 232 pixels wide on the lilac ground, 52 collapsed. Below
 * 640 pixels AppFrame shows it as a menu that slides in, always open (ARCHITECTUUR 3.114).
 */
export function Rail({ home, switcher, groups, footer, collapsed, onToggle, navLabel }: RailProps) {
  const text = useText();
  const hidden = collapsed ? "hidden" : "";
  return (
    <aside
      data-rail={collapsed ? "collapsed" : "open"}
      className={cx(
        "sticky top-0 flex h-dvh flex-none flex-col gap-1 border-r border-border-subtle bg-surface-side py-3",
        collapsed ? "w-[52px] px-1.5" : "w-[232px] px-2.5",
      )}
    >
      <div className={cx("px-2 pt-1 pb-3", hidden)}>
        <Wordmark to={home} />
      </div>
      {switcher}
      <nav aria-label={navLabel ?? text("app.nav.label")} className="mt-2 flex flex-1 flex-col gap-1 overflow-y-auto">
        {groups.map((group) => (
          <div key={group.key} role="group" aria-label={group.label} className="flex flex-col gap-0.5">
            {group.label && (
              <div aria-hidden="true" className={cx("px-2 pt-3.5 pb-1 text-[12px] leading-4 font-medium text-text-muted", hidden)}>
                {group.label}
              </div>
            )}
            {group.items.map((item) => (
              <RailItem key={item.href} {...item} collapsed={collapsed} />
            ))}
          </div>
        ))}
        <div className="mt-auto flex flex-col gap-0.5 pt-3">
          {footer.map((item) => (
            <RailItem key={item.href} {...item} collapsed={collapsed} />
          ))}
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={!collapsed}
            aria-label={text(collapsed ? "app.nav.expand" : "app.nav.collapse")}
            className={cx(
              "mt-1 hidden items-center gap-2.5 rounded-md px-2 py-[7px] text-[13px] leading-5 text-text-muted hover:bg-interactive-subtle hover:text-text-primary sm:flex",
              collapsed && "justify-center",
              focusRing,
            )}
          >
            {collapsed ? <PanelLeftOpen aria-hidden="true" className="size-4" /> : <PanelLeftClose aria-hidden="true" className="size-4" />}
            {!collapsed && <span>{text("app.nav.collapse")}</span>}
          </button>
        </div>
      </nav>
    </aside>
  );
}
