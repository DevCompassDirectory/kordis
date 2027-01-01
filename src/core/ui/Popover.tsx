import {
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { cx } from "./focus";

export interface PopoverProps {
  /** What it opens from, such as a bar in the calendar. Open while there is an anchor. */
  anchor: HTMLElement | null;
  onClose: () => void;
  /** The name of the window for a screen reader. */
  label: string;
  children: ReactNode;
  className?: string;
}

const EDGE = 8;
const GAP = 6;
/** Below this width the window takes the whole width, less 8 on either side. The width of max-sm and phoneQuery. */
const PHONE = 700;
/** Never lower than this, also when there is little room left beside the anchor. */
const LOWEST = 120;

const focusable =
  'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

/** A phone by the width of the window with its scroll bar, like the media query; the size without it. */
function screenWidth() {
  if (typeof window === "undefined") return { phone: false, width: 0 };
  return {
    phone: window.innerWidth < PHONE,
    width: document.documentElement.clientWidth || window.innerWidth,
  };
}

/** Hidden at the top left, to be measured. On a phone already at its width, so the height is the real one. */
function hiddenStyle(): CSSProperties {
  const { phone, width } = screenWidth();
  return {
    position: "fixed",
    top: 0,
    left: 0,
    visibility: "hidden",
    ...(phone ? { width: width - 2 * EDGE } : {}),
  };
}

/**
 * A small window at an anchor (O.56): fixed on the screen, under the anchor and lined up with its left edge, above
 * it when there is no room below, never closer than 8 to an edge, at most 70% of the screen high and then it
 * scrolls. The side of the first measuring stays: growing, it scrolls instead of jumping over the anchor. While
 * the anchor is out of sight, the window goes with it. On a phone it takes the width of the screen. Opening puts
 * the focus in it; Escape, a click outside, Tab past the end and Shift+Tab before the start close it, and the
 * focus goes back to the anchor. On scrolling and resizing it is measured again, not closed; an anchor that is
 * gone from the page closes it. The look of Dropdown.
 */
export function Popover({ anchor, onClose, label, children, className }: PopoverProps) {
  const popup = useRef<HTMLDivElement>(null);
  // The place belongs to one anchor: another anchor is measured again before it shows.
  const [measured, setMeasured] = useState<{ anchor: HTMLElement; style: CSSProperties } | null>(null);
  const place = measured && measured.anchor === anchor ? measured.style : null;
  const close = useRef(onClose);
  useLayoutEffect(() => {
    close.current = onClose;
  });

  useLayoutEffect(() => {
    if (!anchor) return;
    const setPlace = (style: CSSProperties) => setMeasured({ anchor, style });
    let side: "below" | "above" | null = null;
    const measure = () => {
      if (!anchor.isConnected) {
        close.current();
        return;
      }
      const box = anchor.getBoundingClientRect();
      const { phone, width } = screenWidth();
      const height = window.innerHeight;
      const highest = Math.round(height * 0.7);
      const roomBelow = height - box.bottom - GAP - EDGE;
      const roomAbove = box.top - GAP - EDGE;
      if (!side) {
        const own = Math.min(popup.current?.offsetHeight ?? 0, highest);
        side = own > roomBelow && roomAbove > roomBelow ? "above" : "below";
      }
      const maxHeight = Math.max(LOWEST, Math.min(highest, side === "above" ? roomAbove : roomBelow));
      const own = Math.min(popup.current?.offsetHeight ?? 0, maxHeight);
      const next = side === "above" ? box.top - GAP - own : box.bottom + GAP;
      // Kept on the screen only while the anchor is in sight; otherwise it goes out of sight with the anchor.
      const inSight = box.bottom > 0 && box.top < height;
      const top = inSight ? Math.max(EDGE, Math.min(next, height - EDGE - own)) : next;
      if (phone) {
        setPlace({ position: "fixed", top, left: EDGE, width: width - 2 * EDGE, maxHeight });
        return;
      }
      const ownWidth = popup.current?.offsetWidth ?? 0;
      const left = Math.max(EDGE, Math.min(box.left, width - ownWidth - EDGE));
      setPlace({ position: "fixed", top, left, maxHeight });
    };
    measure();
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    // A line that opens inside it, such as "3 anderen", makes it taller: measure again.
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    if (popup.current) observer?.observe(popup.current);
    return () => {
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
      observer?.disconnect();
    };
  }, [anchor]);

  const placed = place !== null;
  useEffect(() => {
    // Only once it has its place: before that it is hidden and cannot take the focus.
    if (!anchor || !placed) return;
    const element = popup.current;
    const first = element?.querySelector<HTMLElement>(focusable) ?? element;
    first?.focus({ preventScroll: true });
  }, [anchor, placed]);

  useEffect(() => {
    if (!anchor) return;
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      close.current();
      if (anchor.isConnected) anchor.focus({ preventScroll: true });
    };
    const onDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (popup.current?.contains(target) || anchor.contains(target)) return;
      close.current();
      // Back to the anchor, unless the click put the focus on something else.
      window.setTimeout(() => {
        const active = document.activeElement;
        if ((!active || active === document.body) && anchor.isConnected) anchor.focus({ preventScroll: true });
      }, 0);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
    };
  }, [anchor]);

  // Tab past the last one or Shift+Tab before the first: closed, and the focus back on the anchor.
  const onTab = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Tab" || !anchor || !popup.current) return;
    const all = [...popup.current.querySelectorAll<HTMLElement>(focusable)];
    const active = document.activeElement;
    const out = event.shiftKey
      ? all.length === 0 || active === all[0] || active === popup.current
      : all.length === 0 || active === all[all.length - 1];
    if (!out) return;
    event.preventDefault();
    close.current();
    if (anchor.isConnected) anchor.focus({ preventScroll: true });
  };

  if (!anchor) return null;
  return (
    <div
      ref={popup}
      role="dialog"
      aria-label={label}
      tabIndex={-1}
      data-popover=""
      onKeyDown={onTab}
      onBlur={(event) => {
        // The focus went somewhere else on the page: close, without taking the focus back. Not to the anchor:
        // a second click on it closes by itself.
        const next = event.relatedTarget as Node | null;
        if (next && !popup.current?.contains(next) && !anchor.contains(next)) close.current();
      }}
      style={place ?? hiddenStyle()}
      className={cx(
        "z-50 max-w-[calc(100vw-16px)] min-w-[250px] overflow-y-auto rounded-[10px] border border-border-subtle bg-surface-overlay py-1 shadow-md outline-none",
        className,
      )}
    >
      {children}
    </div>
  );
}
