import { type ReactNode, useEffect, useRef } from "react";
import { useLocation } from "react-router";
import { useText } from "~/core/i18n/useText";
import { cx, focusRing } from "~/core/ui";
import { ShellProvider, useShell } from "./shell";

export interface AppFrameProps {
  /** The rail, built by app/AppLayout from the company you work for. */
  rail: ReactNode;
  /** The bar above the page: the path, +, the bell and your account (TopBar). */
  topBar?: ReactNode;
  /** A line right under the top bar, such as the bar when there is no connection (O.39). */
  banner?: ReactNode;
  children: ReactNode;
}

/**
 * The shell of groups E to H (COMPONENTS 5.1, DESIGN 5.4): the menu on the left, the top bar above the page.
 * Below 960 pixels the menu is a panel that slides in from the left (O.38): a choice, Escape, Menu sluiten or a
 * tap outside closes it, the focus goes to the first link and back to the button that opened it (ARCHITECTUUR 3.114).
 */
export function AppFrame(props: AppFrameProps) {
  return (
    <ShellProvider>
      <Frame {...props} />
    </ShellProvider>
  );
}

function Frame({ rail, topBar, banner, children }: AppFrameProps) {
  const text = useText();
  const shell = useShell()!;
  const { menuOpen, setMenuOpen } = shell;
  const { pathname } = useLocation();
  const drawer = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  // A choice in the menu goes to another page: the menu closes.
  useEffect(() => setMenuOpen(false), [pathname, setMenuOpen]);

  useEffect(() => {
    if (!menuOpen) {
      opener.current?.focus();
      opener.current = null;
      return;
    }
    opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    drawer.current?.querySelector<HTMLElement>("nav a[href]")?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen, setMenuOpen]);

  return (
    <div data-frame="app" className="flex min-h-dvh bg-surface-ground text-text-primary">
      <a
        href="#inhoud"
        className={cx("sr-only z-50 rounded-md bg-surface px-3 py-2 text-[14px] focus:not-sr-only focus:fixed focus:top-3 focus:left-3", focusRing)}
      >
        {text("common.skipToContent")}
      </a>
      {menuOpen && (
        <div aria-hidden="true" data-menu-backdrop="" onClick={() => setMenuOpen(false)} className="fixed inset-0 z-40 bg-[rgb(23_21_43/0.45)] md:hidden" />
      )}
      <div
        ref={drawer}
        data-menu={menuOpen ? "open" : "closed"}
        className={cx(
          "flex-none max-md:fixed max-md:inset-y-0 max-md:left-0 max-md:z-50 max-md:transition-transform max-md:duration-200 motion-reduce:transition-none",
          menuOpen ? "max-md:translate-x-0" : "max-md:invisible max-md:-translate-x-full",
        )}
      >
        {rail}
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        {topBar}
        {banner}
        <main id="inhoud" tabIndex={-1} className="flex min-w-0 flex-1 flex-col outline-none">
          {children}
        </main>
      </div>
    </div>
  );
}
