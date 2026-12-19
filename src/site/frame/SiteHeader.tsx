import { useEffect, useId, useRef, useState } from "react";
import { NavLink as RouterLink, useLocation } from "react-router";
import { useText } from "~/core/i18n/useText";
import { cx, focusRing } from "~/core/ui";
import { type NavGroup, isGroup, siteNavigation } from "./navigation";
import { PrimaryCta } from "./PrimaryCta";
import { ThemeSwitch } from "./ThemeSwitch";
import { Wordmark } from "./Wordmark";

const linkClass = cx(
  "rounded-sm text-[14.5px] text-text-secondary no-underline hover:text-text-primary aria-[current=page]:text-text-primary",
  focusRing,
);

/** Closes on Escape and on a click outside. */
function useDismiss(open: boolean, close: () => void, ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && close();
    const onClick = (event: MouseEvent) => ref.current && !ref.current.contains(event.target as Node) && close();
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [open, close, ref]);
}

function GroupMenu({ group }: { group: NavGroup }) {
  const text = useText();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  useDismiss(open, () => setOpen(false), ref);
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((value) => !value)}
        className={cx(linkClass, "flex cursor-pointer items-center gap-1 border-0 bg-transparent p-0 font-[inherit]")}
      >
        {text(group.key)}
        <svg aria-hidden="true" viewBox="0 0 10 6" className={cx("h-1.5 w-2.5 transition-transform", open && "rotate-180")}>
          <path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </button>
      <ul
        id={id}
        hidden={!open}
        className="absolute top-8 left-[-12px] m-0 flex min-w-[200px] list-none flex-col gap-1 rounded-lg border border-border-subtle bg-surface-overlay p-2 shadow-md"
      >
        {group.children.map((child) => (
          <li key={child.key}>
            <RouterLink to={child.to} onClick={() => setOpen(false)} className={cx(linkClass, "block px-2.5 py-1.5")}>
              {text(child.key)}
            </RouterLink>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * The header of the site (DESIGN-SITE 3): sticky, half transparent with a blur, a line under it.
 * Under 980 pixels the links go behind a button Menu.
 */
export function SiteHeader() {
  const text = useText();
  const items = siteNavigation();
  const { pathname } = useLocation();
  // The menu remembers on which page it opened, so it is shut again after a link.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const menuOpen = openOn === pathname;
  const menuId = useId();
  const panel = useRef<HTMLDivElement>(null);
  useDismiss(menuOpen, () => setOpenOn(null), panel);

  return (
    <header className="sticky top-0 z-10 border-b border-border-subtle bg-[color-mix(in_srgb,var(--surface)_88%,transparent)] backdrop-blur-[10px]">
      <div ref={panel} className="mx-auto max-w-[1120px] px-6">
        <div className="flex h-16 items-center gap-7">
          <Wordmark />
          <nav aria-label={text("site.nav.label")} className="ml-auto hidden items-center gap-[22px] lg:flex">
            {items.map((item) =>
              isGroup(item) ? (
                <GroupMenu key={item.key} group={item} />
              ) : (
                <RouterLink key={item.key} to={item.to} className={linkClass}>
                  {text(item.key)}
                </RouterLink>
              ),
            )}
          </nav>
          <div className="ml-auto flex items-center gap-3 lg:ml-0">
            <ThemeSwitch />
            <button
              type="button"
              aria-expanded={menuOpen}
              aria-controls={menuId}
              onClick={() => setOpenOn(menuOpen ? null : pathname)}
              className={cx(
                "h-9 cursor-pointer rounded-md border border-border-default bg-transparent px-3 text-[14px] font-medium text-text-primary lg:hidden",
                focusRing,
              )}
            >
              {text(menuOpen ? "site.nav.close" : "site.nav.menu")}
            </button>
            <span className="hidden sm:contents">
              <PrimaryCta placement="header" />
            </span>
          </div>
        </div>
        <nav id={menuId} hidden={!menuOpen} aria-label={text("site.nav.label")} className="border-t border-border-subtle py-4 lg:hidden">
          <ul className="m-0 flex list-none flex-col gap-1 p-0">
            {items.flatMap((item) => (isGroup(item) ? item.children : [item])).map((item) => (
              <li key={item.key}>
                <RouterLink to={item.to} className={cx(linkClass, "block py-2 text-[16px]")}>
                  {text(item.key)}
                </RouterLink>
              </li>
            ))}
          </ul>
          <div className="mt-3 sm:hidden">
            <PrimaryCta placement="menu" />
          </div>
        </nav>
      </div>
    </header>
  );
}
