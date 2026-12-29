import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { NavLink as RouterLink } from "react-router";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { cx, focusRing } from "~/core/ui";
import { setTheme, shownTheme } from "~/core/ui/theme";
import { type NavItem, isGroup } from "./navigation";

export interface SiteMenuSheetProps {
  items: NavItem[];
  /** Inloggen in the sheet, when it does not fit next to the button. */
  login: boolean;
}

/** 19rem, the width of the sheet in the proef. */
const SHEET = 304;
const noSubscription = () => () => {};
const supportsPopover = () => typeof HTMLElement !== "undefined" && "showPopover" in HTMLElement.prototype;

const sheetLink = cx(
  "flex min-h-10 items-center rounded-[8px] px-[0.7em] py-[0.35em] text-[clamp(18px,5vw,22px)] leading-tight font-medium text-surface-ground no-underline hover:bg-surface-ground/10 aria-[current=page]:underline pointer-coarse:min-h-11",
  "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-surface-ground",
);

/**
 * The sheet Menu (B.4), after menu.js of the proef: a button with two lines that become a cross, and a sheet
 * in the top layer through the Popover API, so Escape and a click outside close it by themselves. It opens
 * down or up where there is room, and closes on scrolling, when the focus leaves it and after a link. After
 * Escape the focus goes back to the button. Without the Popover API it works the same with its own handlers.
 */
export function SiteMenuSheet({ items, login }: SiteMenuSheetProps) {
  const text = useText();
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  // False while building in advance and hydrating, so the sheet then works with its own handlers.
  const popover = useSyncExternalStore(noSubscription, supportsPopover, () => false);
  const [place, setPlace] = useState<{ top?: number; bottom?: number; left: number; width: number; maxHeight: number }>({
    left: 10,
    width: SHEET,
    maxHeight: 600,
  });

  function measure() {
    const rect = button.current?.getBoundingClientRect();
    if (!rect) return;
    const h = document.documentElement.clientHeight;
    const w = document.documentElement.clientWidth;
    const down = h - rect.bottom >= rect.top;
    const edge = (down ? rect.bottom : h - rect.top) + 4;
    // Under the button, its right edge in line with the button, never closer than 10 to either side.
    const width = Math.min(SHEET, w - 20);
    setPlace({
      ...(down ? { top: edge } : { bottom: edge }),
      left: Math.min(Math.max(10, rect.right - width), w - 10 - width),
      width,
      maxHeight: Math.max(1, h - edge - 10),
    });
  }

  function show() {
    measure();
    if (popover) panel.current?.showPopover();
    setOpen(true);
  }

  function hide(returnFocus: boolean) {
    if (popover && panel.current?.matches(":popover-open")) panel.current.hidePopover();
    setOpen(false);
    if (returnFocus) button.current?.focus();
  }

  // The Popover API closes the sheet on Escape and a click outside: follow it, and give the focus back.
  useEffect(() => {
    const element = panel.current;
    if (!element || !popover) return;
    const onToggle = (event: Event) => {
      if ((event as ToggleEvent).newState === "closed") {
        setOpen(false);
        const active = document.activeElement;
        if (!active || active === document.body || element.contains(active)) button.current?.focus();
      }
    };
    element.addEventListener("toggle", onToggle);
    return () => element.removeEventListener("toggle", onToggle);
  }, [popover]);

  useEffect(() => {
    if (!open) return;
    const onScroll = () => hide(false);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !popover) hide(true);
    };
    const onDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (!popover && !panel.current?.contains(target) && !button.current?.contains(target)) hide(false);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
    };
    // hide only reads refs and the popover flag.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, popover]);

  const close = () => hide(false);

  return (
    <>
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        // The word stays Menu, so the button keeps its width; the cross and the name say it closes.
        aria-label={text(open ? "site.nav.close" : "site.nav.menu")}
        onClick={() => (open ? hide(false) : show())}
        className={cx(
          "inline-flex min-h-11 flex-none cursor-pointer items-center gap-2.5 rounded-[9px] border-0 bg-transparent px-3.5 text-[15.5px] font-medium text-text-primary ring-1 ring-border-default ring-inset hover:bg-surface hover:ring-text-muted",
          focusRing,
        )}
      >
        <span aria-hidden="true" data-lines={open ? "cross" : "lines"} className="relative block h-2.5 w-4">
          <span className={cx("absolute left-0 h-[1.5px] w-4 rounded-full bg-current transition-transform", open ? "top-1 rotate-45" : "top-0")} />
          <span className={cx("absolute left-0 h-[1.5px] w-4 rounded-full bg-current transition-transform", open ? "top-1 -rotate-45" : "top-2")} />
        </span>
        {text("site.nav.menu")}
      </button>
      <div
        ref={panel}
        id={id}
        data-sheet=""
        popover={popover ? "auto" : undefined}
        hidden={popover ? undefined : !open}
        onBlur={(event) => {
          const next = event.relatedTarget as Node | null;
          if (next && !panel.current?.contains(next) && next !== button.current) hide(false);
        }}
        style={{ inset: "auto", position: "fixed", top: place.top, bottom: place.bottom, left: place.left, width: place.width, maxHeight: place.maxHeight }}
        className="z-50 m-0 overflow-auto rounded-[14px] border-0 bg-text-primary p-2 text-surface-ground shadow-lg"
      >
        <nav aria-label={text("site.nav.label")}>
          <ul className="m-0 flex list-none flex-col p-0">
            {items.map((item) =>
              isGroup(item) ? (
                <li key={item.key} className="py-1">
                  <p className="m-0 px-[0.85em] pt-2 pb-1 text-[13px] font-semibold text-surface-ground/70">{text(item.key)}</p>
                  <ul className="m-0 list-none p-0">
                    {item.children.map((child) => (
                      <li key={child.key}>
                        <RouterLink to={child.to} end onClick={close} className={sheetLink}>
                          {text(child.key)}
                        </RouterLink>
                      </li>
                    ))}
                  </ul>
                </li>
              ) : (
                <li key={item.key}>
                  <RouterLink to={item.to} end onClick={close} className={sheetLink}>
                    {text(item.key)}
                  </RouterLink>
                </li>
              ),
            )}
            {login && (
              <li>
                <RouterLink to={href("login")} onClick={close} className={sheetLink}>
                  {text("site.nav.login")}
                </RouterLink>
              </li>
            )}
            <li className="mt-1 border-t border-surface-ground/15 pt-1">
              <button
                type="button"
                onClick={() => setTheme(shownTheme() === "dark" ? "light" : "dark")}
                className={cx(sheetLink, "w-full cursor-pointer border-0 bg-transparent text-left text-[16px]")}
              >
                {text("site.nav.theme")}
              </button>
            </li>
          </ul>
        </nav>
      </div>
    </>
  );
}
