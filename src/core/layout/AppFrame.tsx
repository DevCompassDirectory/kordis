import { X } from "lucide-react";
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
  /** A line above everything, such as the bar when there is no connection. */
  banner?: ReactNode;
  children: ReactNode;
}

/**
 * The shell of groups E to H (COMPONENTS 5.1, DESIGN 5.4): the rail on the left, the top bar above the page.
 * Below 640 pixels the rail is a menu that slides in from the left: a choice, Escape or a tap outside
 * closes it, and the focus goes back to the button that opened it (ARCHITECTUUR 3.114).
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
    drawer.current?.querySelector<HTMLElement>("a[href], button")?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen, setMenuOpen]);

  return (
    <div data-frame="app" className="flex min-h-dvh bg-surface-sunken text-text-primary">
      <a
        href="#inhoud"
        className={cx(
          "sr-only z-50 rounded-md bg-surface px-3 py-2 text-[14px] focus:not-sr-only focus:fixed focus:top-3 focus:left-3",
          focusRing,
        )}
      >
        {text("common.skipToContent")}
      </a>
      {menuOpen && (
        <div
          aria-hidden="true"
          data-menu-backdrop=""
          onClick={() => setMenuOpen(false)}
          className="fixed inset-0 z-40 bg-[rgb(17_15_36/0.45)] sm:hidden"
        />
      )}
      <div
        ref={drawer}
        data-menu={menuOpen ? "open" : "closed"}
        className={cx(
          "flex-none max-sm:fixed max-sm:inset-y-0 max-sm:left-0 max-sm:z-50 max-sm:shadow-md max-sm:transition-transform max-sm:duration-200",
          menuOpen ? "max-sm:translate-x-0" : "max-sm:invisible max-sm:-translate-x-full",
        )}
      >
        {rail}
        {menuOpen && (
          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            aria-label={text("app.top.menuClose")}
            className={cx("absolute top-3 -right-11 grid size-8 place-items-center rounded-full bg-surface text-text-secondary sm:hidden", focusRing)}
          >
            <X aria-hidden="true" className="size-4" />
          </button>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        {banner}
        {topBar}
        <main id="inhoud" tabIndex={-1} className="flex min-w-0 flex-1 flex-col outline-none">
          {children}
        </main>
      </div>
    </div>
  );
}
