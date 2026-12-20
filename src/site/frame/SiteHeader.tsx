import { useId, useRef, useState } from "react";
import { NavLink as RouterLink, useLocation } from "react-router";
import { useText } from "~/core/i18n/useText";
import { cx, focusRing } from "~/core/ui";
import { FeaturesMenu, featureMenuLinks } from "./FeaturesMenu";
import { MenuLink, MenuButton, linkClass, useDismiss } from "./menuParts";
import { type NavGroup, isGroup, siteNavigation } from "./navigation";
import { PrimaryCta } from "./PrimaryCta";
import { ThemeSwitch } from "./ThemeSwitch";
import { Wordmark } from "./Wordmark";

function GroupMenu({ group }: { group: NavGroup }) {
  const text = useText();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  const close = () => setOpen(false);
  useDismiss(open, close, ref);
  return (
    <div ref={ref} className="relative">
      <MenuButton
        open={open}
        controls={id}
        onClick={() => setOpen((value) => !value)}
      >
        {text(group.key)}
      </MenuButton>
      <ul
        id={id}
        hidden={!open}
        className="absolute top-9 left-[-16px] m-0 flex w-[330px] list-none flex-col gap-0.5 rounded-xl border border-border-subtle bg-surface-overlay p-2 shadow-md"
      >
        {group.children.map((child) => (
          <li key={child.key}>
            <MenuLink
              to={child.to}
              icon={child.icon}
              title={text(child.key)}
              body={child.body ? text(child.body) : undefined}
              onClick={close}
            />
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
    <header className="sticky top-0 z-10 print:hidden border-b border-border-subtle bg-[color-mix(in_srgb,var(--surface)_88%,transparent)] backdrop-blur-[10px]">
      <div ref={panel} className="mx-auto max-w-[1120px] px-6">
        <div className="flex h-16 items-center gap-7">
          <Wordmark />
          <nav
            aria-label={text("site.nav.label")}
            className="ml-auto hidden items-center gap-[22px] lg:flex"
          >
            {items.map((item) =>
              isGroup(item) ? (
                <GroupMenu key={item.key} group={item} />
              ) : item.menu === "features" ? (
                <FeaturesMenu key={item.key} />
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
        <nav
          id={menuId}
          hidden={!menuOpen}
          aria-label={text("site.nav.label")}
          className="border-t border-border-subtle py-4 lg:hidden"
        >
          {/* On a phone the menus are open sections: Functies with the overview and the pages of
              the modules, Voor wie with its three pages, each with its icon. */}
          <ul className="m-0 flex list-none flex-col gap-1 p-0">
            {items.map((item) =>
              isGroup(item) || item.menu === "features" ? (
                <li key={item.key} className="py-2">
                  <p className="m-0 mb-1 px-2 text-[12px] font-semibold tracking-[0.04em] text-text-muted uppercase">
                    {text(item.key)}
                  </p>
                  <ul className="m-0 flex list-none flex-col p-0">
                    {(isGroup(item) ? item.children : featureMenuLinks()).map(
                      (child) => (
                        <li key={child.to}>
                          <MenuLink
                            to={child.to}
                            icon={child.icon}
                            title={
                              "title" in child
                                ? text(child.title)
                                : text(child.key)
                            }
                            body={child.body ? text(child.body) : undefined}
                            onClick={() => setOpenOn(null)}
                          />
                        </li>
                      ),
                    )}
                  </ul>
                </li>
              ) : (
                <li key={item.key}>
                  <RouterLink
                    to={item.to}
                    className={cx(linkClass, "block px-2 py-2 text-[16px]")}
                  >
                    {text(item.key)}
                  </RouterLink>
                </li>
              ),
            )}
          </ul>
          <div className="mt-3 sm:hidden">
            <PrimaryCta placement="menu" />
          </div>
        </nav>
      </div>
    </header>
  );
}
