// The small menu of a place in Inplannen (O.50): under what you clicked, or above it when there is no room below,
// as the proef does. It stands fixed on the screen, so a card never cuts it off and nothing in the card moves.
// Escape, a click elsewhere, scrolling or a new size closes it, and the focus goes back to the place.
import { type KeyboardEvent, type ReactNode, useEffect, useLayoutEffect, useRef } from "react";
import { cx, focusRing } from "~/core/ui";

export interface BoardMenuProps {
  /** What it opens from: a place or an open place. Null is closed. */
  anchor: HTMLElement | null;
  onClose: () => void;
  /** The part at the top: who or which place, with a small line under it. */
  title: ReactNode;
  sub?: ReactNode;
  width?: number;
  children: ReactNode;
}

export function BoardMenu({ anchor, onClose, title, sub, width = 280, children }: BoardMenuProps) {
  const box = useRef<HTMLDivElement>(null);
  // The place is measured and set on the element itself, before the screen is drawn: nothing jumps.
  useLayoutEffect(() => {
    const el = box.current;
    if (!anchor || !el) return;
    const r = anchor.getBoundingClientRect();
    const h = el.offsetHeight;
    const w = Math.min(width, window.innerWidth - 16);
    // The fixed bar at the bottom of Inplannen counts as the end of the room.
    const bar = document.querySelector("[data-board-bar]")?.getBoundingClientRect().top ?? window.innerHeight;
    const limit = Math.min(window.innerHeight, bar) - 8;
    const below = r.bottom + 6 + h <= limit || r.top - 6 - h < 8;
    el.style.width = `${w}px`;
    el.style.left = `${Math.max(8, Math.min(r.left, window.innerWidth - w - 8))}px`;
    el.style.top = `${below ? r.bottom + 6 : r.top - 6 - h}px`;
    el.style.visibility = "visible";
    el.querySelector<HTMLElement>("button, a")?.focus({ preventScroll: true });
  }, [anchor, width]);

  useEffect(() => {
    if (!anchor) return;
    const away = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node) && !anchor.contains(e.target as Node)) onClose();
    };
    const gone = () => onClose();
    document.addEventListener("pointerdown", away);
    window.addEventListener("resize", gone);
    window.addEventListener("scroll", gone, true);
    return () => {
      document.removeEventListener("pointerdown", away);
      window.removeEventListener("resize", gone);
      window.removeEventListener("scroll", gone, true);
    };
  }, [anchor, onClose]);

  if (!anchor) return null;
  const items = () => [...(box.current?.querySelectorAll<HTMLElement>("button:not([disabled]), a") ?? [])];
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
      anchor.focus();
      return;
    }
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const list = items();
    const at = list.indexOf(document.activeElement as HTMLElement);
    const next = e.key === "ArrowDown" ? (at + 1) % list.length : (at - 1 + list.length) % list.length;
    list[next]?.focus();
  };

  return (
    <div
      ref={box}
      role="menu"
      data-board-menu=""
      onKeyDown={onKey}
      style={{ position: "fixed", visibility: "hidden", width }}
      className="z-50 rounded-[10px] border border-border-subtle bg-surface-overlay p-1 shadow-md"
    >
      <div className="px-2.5 pt-1.5 pb-1 text-[13px] leading-5 font-strong text-text-primary">
        {title}
        {sub && <span className="block text-[12px] leading-4 font-normal text-text-muted">{sub}</span>}
      </div>
      {children}
    </div>
  );
}

/** A line of the menu: a handling, or a danger one such as Afmelden. */
export function BoardMenuItem({
  onSelect,
  danger = false,
  divider = false,
  children,
}: {
  onSelect: () => void;
  danger?: boolean;
  divider?: boolean;
  children: ReactNode;
}) {
  return (
    <>
      {divider && <hr className="mx-1 my-1 border-0 border-t border-border-subtle" />}
      <button
        type="button"
        role="menuitem"
        onClick={onSelect}
        className={cx(
          "flex w-full cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-[13px] leading-5 hover:bg-surface-sunken",
          danger ? "text-danger-fg" : "text-text-primary",
          focusRing,
        )}
      >
        {children}
      </button>
    </>
  );
}
