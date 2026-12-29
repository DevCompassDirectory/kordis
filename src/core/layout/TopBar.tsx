import { Menu, Plus } from "lucide-react";
import type { ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useText } from "~/core/i18n/useText";
import { cx, Dropdown, focusRing } from "~/core/ui";
import { useShell } from "./shell";

export interface TopBarProps {
  /** The part of the menu you are in. Empty on a page outside the menu. */
  section?: { label: string; href: string };
  /** What + makes. Empty: no button. Only what the role may do (app/newActions). */
  newActions?: Array<{ label: string; href: string }>;
  /** The bell, from the module notifications. */
  bell?: ReactNode;
  /** The menu of your account. */
  account?: ReactNode;
}

/**
 * The bar above the page (DESIGN 5.4 and 11.1), 44 pixels: on the left the path, on the right +, the bell
 * and your account. On a phone the button for the menu stands first. It never moves the page below it.
 */
export function TopBar({
  section,
  newActions = [],
  bell,
  account,
}: TopBarProps) {
  const text = useText();
  const navigate = useNavigate();
  const shell = useShell();
  const { pathname } = useLocation();
  const title = shell?.title ?? null;
  // On the page of the part itself the path is only the part, also when its title says it in other words
  // (Werk-paspoort on Paspoort).
  const onSection =
    section !== undefined && trimSlash(pathname) === trimSlash(section.href);
  const showTitle = title && title !== section?.label && !onSection;
  return (
    <div
      data-top-bar=""
      className="sticky top-0 z-20 flex h-11 flex-none items-center gap-2 border-b border-border-subtle bg-surface-ground px-3 sm:px-4"
    >
      {shell && (
        <button
          type="button"
          onClick={() => shell.setMenuOpen(true)}
          aria-label={text("app.top.menuOpen")}
          aria-expanded={shell.menuOpen}
          className={cx(
            "grid size-8 flex-none cursor-pointer place-items-center rounded-md border border-border-subtle bg-surface text-text-secondary hover:bg-surface-sunken hover:text-text-primary sm:hidden",
            focusRing,
          )}
        >
          <Menu aria-hidden="true" className="size-[18px]" />
        </button>
      )}
      <nav aria-label={text("app.top.path")} className="min-w-0 flex-1">
        <ol className="m-0 flex min-w-0 list-none items-center gap-1.5 p-0 text-[13px] leading-5">
          {section && (
            <li
              className={cx(
                "min-w-0 truncate",
                showTitle ? "flex-none max-sm:hidden" : "",
              )}
            >
              {showTitle ? (
                <Link
                  to={section.href}
                  className={cx(
                    "rounded-sm text-text-muted no-underline hover:text-text-primary",
                    focusRing,
                  )}
                >
                  {section.label}
                </Link>
              ) : (
                <span
                  aria-current="page"
                  className="font-semibold text-text-primary"
                >
                  {section.label}
                </span>
              )}
            </li>
          )}
          {showTitle && (
            <>
              {section && (
                <li
                  aria-hidden="true"
                  className="flex-none text-text-muted max-sm:hidden"
                >
                  /
                </li>
              )}
              <li
                aria-current="page"
                className="min-w-0 truncate font-semibold text-text-primary"
              >
                {title}
              </li>
            </>
          )}
        </ol>
      </nav>
      <div className="flex flex-none items-center gap-1.5">
        {newActions.length > 0 && (
          <Dropdown
            align="end"
            buttonClassName="grid size-8 cursor-pointer place-items-center rounded-md border border-border-subtle bg-surface text-text-secondary hover:bg-surface-sunken hover:text-text-primary"
            trigger={
              <>
                <span className="sr-only">{text("app.top.new")}</span>
                <Plus aria-hidden="true" className="size-4" />
              </>
            }
            items={newActions.map((action) => ({
              label: action.label,
              onSelect: () => void navigate(action.href),
            }))}
          />
        )}
        {bell}
        {account}
      </div>
    </div>
  );
}

function trimSlash(path: string): string {
  return path.length > 1 ? path.replace(/\/+$/, "") : path;
}
