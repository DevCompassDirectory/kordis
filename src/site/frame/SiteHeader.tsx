import { useId, useLayoutEffect, useRef, useState } from "react";
import { NavLink as RouterLink } from "react-router";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { cx, focusRing, Wordmark } from "~/core/ui";
import { siteWrap } from "~/site/blocks/Section";
import { MenuButton, linkClass, useDismiss } from "./menuParts";
import { type NavGroup, isGroup, sheetNavigation, siteNavigation } from "./navigation";
import { SiteMenuSheet } from "./SiteMenuSheet";
import { ThemeSwitch } from "./ThemeSwitch";

const GAP = 30;

/** Voor wie in the header: a small sheet with three plain links (B.4). */
function GroupMenu({ group }: { group: NavGroup }) {
  const text = useText();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  const close = () => setOpen(false);
  useDismiss(open, close, ref);
  return (
    <div ref={ref} className="relative">
      <MenuButton open={open} controls={id} onClick={() => setOpen((value) => !value)}>
        {text(group.key)}
      </MenuButton>
      <ul
        id={id}
        hidden={!open}
        className="absolute top-full left-[-12px] z-20 m-0 mt-2 flex w-[230px] list-none flex-col rounded-[12px] border border-border-subtle bg-surface p-1.5 shadow-md"
      >
        {group.children.map((child) => (
          <li key={child.key}>
            <RouterLink
              to={child.to}
              end
              onClick={close}
              className={cx("block rounded-[8px] px-3 py-2 text-[15px] font-medium text-text-primary no-underline hover:bg-surface-sunken", focusRing)}
            >
              {text(child.key)}
            </RouterLink>
          </li>
        ))}
      </ul>
    </div>
  );
}

const loginClass = cx(
  "inline-flex min-h-11 flex-none items-center rounded-[9px] px-3.5 text-[15.5px] font-medium whitespace-nowrap text-text-primary no-underline ring-1 ring-border-default ring-inset hover:bg-surface hover:ring-text-muted",
  focusRing,
);

/**
 * The header of E (B.4, DESIGN-SITE 3): no sticky bar, no blur and no line. The wordmark, the links (Functies, Voor wie, Prijzen, and Backstage from three articles),
 * Inloggen with a border and the switch of light and dark. It folds into the sheet Menu at the width where
 * the links really do not fit, measured as menu.js does, not at a fixed width.
 */
export function SiteHeader() {
  const text = useText();
  const items = siteNavigation();
  const nav = useRef<HTMLElement>(null);
  const brand = useRef<HTMLSpanElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const end = useRef<HTMLDivElement>(null);
  const sheetButton = useRef<HTMLDivElement>(null);
  const loginProbe = useRef<HTMLSpanElement>(null);
  // null until measured: then CSS decides, so the page built in advance looks right before the script runs.
  const [fold, setFold] = useState<{ folded: boolean; login: boolean } | null>(null);

  useLayoutEffect(() => {
    const element = nav.current;
    if (!element) return;
    const measure = () => {
      const width = element.clientWidth;
      // Without a layout (a test, or before the page is laid out) CSS decides.
      if (!width) return;
      const wordmark = brand.current?.offsetWidth ?? 0;
      const links = row.current?.scrollWidth ?? 0;
      const ends = end.current?.scrollWidth ?? 0;
      const login = loginProbe.current?.offsetWidth ?? 0;
      const sheet = sheetButton.current?.scrollWidth ?? 0;
      const folded = wordmark + GAP + links + GAP + ends > width;
      setFold({ folded, login: !folded || wordmark + GAP + login + 12 + sheet <= width });
    };
    measure();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    observer?.observe(element);
    void document.fonts?.ready.then(measure);
    return () => observer?.disconnect();
  }, []);

  const folded = fold?.folded;
  return (
    <header className="print:hidden">
      <div className={siteWrap}>
        <nav
          ref={nav}
          aria-label={text("site.nav.label")}
          data-folded={folded === undefined ? undefined : String(folded)}
          className="relative flex items-center gap-x-[30px] overflow-x-clip py-[22px]"
        >
          <span ref={brand} className="mr-auto flex-none">
            <Wordmark to={href("home")} />
          </span>
          {/* The links, measured even when folded: invisible then, so their width is still known. */}
          <div
            ref={row}
            aria-hidden={folded ? true : undefined}
            inert={folded ? true : undefined}
            className={cx(
              "flex flex-none items-center gap-x-[30px]",
              folded === undefined && "max-lg:hidden",
              folded && "pointer-events-none invisible absolute",
            )}
          >
            {items.map((item) =>
              isGroup(item) ? (
                <GroupMenu key={item.key} group={item} />
              ) : (
                <RouterLink key={item.key} to={item.to} end className={linkClass}>
                  {text(item.key)}
                </RouterLink>
              ),
            )}
          </div>
          <div
            ref={end}
            className={cx("flex flex-none items-center gap-3", folded === undefined && "max-lg:hidden", folded && "pointer-events-none invisible absolute")}
            aria-hidden={folded ? true : undefined}
            inert={folded ? true : undefined}
          >
            <RouterLink to={href("login")} className={loginClass}>
              {text("site.nav.login")}
            </RouterLink>
            <ThemeSwitch />
          </div>
          <span ref={loginProbe} aria-hidden="true" className={cx(loginClass, "pointer-events-none invisible absolute")}>
            {text("site.nav.login")}
          </span>
          <div ref={sheetButton} className={cx("flex flex-none items-center gap-3", folded === undefined ? "lg:hidden" : !folded && "hidden")}>
            {folded && fold?.login && (
              <RouterLink to={href("login")} className={loginClass}>
                {text("site.nav.login")}
              </RouterLink>
            )}
            <SiteMenuSheet items={sheetNavigation()} login={!fold?.login} />
          </div>
        </nav>
      </div>
    </header>
  );
}
