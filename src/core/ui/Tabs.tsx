import {
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import { Badge } from "./Badge";
import { cx, focusRing } from "./focus";

export interface TabsProps {
  tabs: Array<{ key: string; label: string; count?: number }>;
  active: string;
  onChange: (key: string) => void;
  /** Segmented: two or three choices in one rounded block, as Per dag and Per persoon (D.7b). */
  variant?: "line" | "segmented";
  /** Line only: something at the right on the same bottom line, such as a link or a ghost button. */
  end?: ReactNode;
}

/** The ids that tie a tab and its panel together. The page renders the panel with these. */
export function tabPanelProps(key: string) {
  return {
    id: `tabpanel-${key}`,
    role: "tabpanel" as const,
    "aria-labelledby": `tab-${key}`,
    tabIndex: 0,
  };
}

/** How far the fade at an edge reaches, and how far a tab stays clear of it. */
const FADE = 32;

function fadeMask(left: boolean, right: boolean) {
  if (left && right)
    return "[mask-image:linear-gradient(to_right,transparent,black_32px,black_calc(100%-32px),transparent)]";
  if (right)
    return "[mask-image:linear-gradient(to_right,black_calc(100%-32px),transparent)]";
  if (left)
    return "[mask-image:linear-gradient(to_right,transparent,black_32px)]";
  return "";
}

/**
 * For a row of tabs that may not fit (PageTabs and the line Tabs). The row scrolls sideways, the edge that
 * has more fades out, and the current tab (`aria-current="page"` or `aria-selected="true"`) is scrolled
 * clear of the fade: when it changes, when the row or a tab changes size, and once the fonts have loaded,
 * because the web font makes the tabs wider. Put `ref` on the element that scrolls and `fade` in its class.
 */
export function useTabOverflow<T extends HTMLElement>(current: unknown) {
  const ref = useRef<T>(null);
  const [edges, setEdges] = useState({ left: false, right: false });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let gone = false;
    const measure = () => {
      if (gone) return;
      const left = el.scrollLeft > 1;
      const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 1;
      setEdges((was) =>
        was.left === left && was.right === right ? was : { left, right },
      );
    };
    // With rectangles, so it does not matter which element is the offset parent.
    const reveal = () => {
      if (gone) return;
      const tab = el.querySelector<HTMLElement>(
        '[aria-current="page"], [aria-selected="true"]',
      );
      if (tab && el.scrollWidth > el.clientWidth + 1) {
        const box = el.getBoundingClientRect();
        const at = tab.getBoundingClientRect();
        if (at.right + FADE > box.right)
          el.scrollLeft += at.right + FADE - box.right;
        else if (at.left - FADE < box.left)
          el.scrollLeft -= box.left - (at.left - FADE);
      }
      measure();
    };
    reveal();
    el.addEventListener("scroll", measure, { passive: true });
    const observer =
      typeof ResizeObserver === "undefined" ? null : new ResizeObserver(reveal);
    if (observer) {
      observer.observe(el);
      for (const child of Array.from(el.children)) observer.observe(child);
    }
    void document.fonts?.ready.then(reveal);
    return () => {
      gone = true;
      el.removeEventListener("scroll", measure);
      observer?.disconnect();
    };
  }, [current]);

  return { ref, fade: fadeMask(edges.left, edges.right) };
}

/**
 * Tabs on one page (KORDIS-DESIGN 4.10). Only the chosen tab is in the Tab order; the arrows, Home and
 * End move and choose at once. A tab with its own address is PageTabs (COMPONENTS 4).
 */
export function Tabs({
  tabs,
  active,
  onChange,
  variant = "line",
  end,
}: TabsProps) {
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const line = variant === "line";
  const { ref: listRef, fade } = useTabOverflow<HTMLDivElement>(
    `${active}:${tabs.length}:${line}`,
  );
  const index = Math.max(
    0,
    tabs.findIndex((tab) => tab.key === active),
  );

  const go = (next: number) => {
    const tab = tabs[(next + tabs.length) % tabs.length]!;
    onChange(tab.key);
    refs.current[tab.key]?.focus();
  };

  const onKey = (event: KeyboardEvent) => {
    const moves: Record<string, number> = {
      ArrowRight: index + 1,
      ArrowLeft: index - 1,
      Home: 0,
      End: tabs.length - 1,
    };
    if (event.key in moves) {
      event.preventDefault();
      go(moves[event.key]!);
    }
  };

  const list = (
    <div
      ref={line ? listRef : undefined}
      role="tablist"
      onKeyDown={onKey}
      className={
        line
          ? cx(
              "flex min-w-0 flex-1 gap-1 overflow-x-auto overflow-y-hidden [scrollbar-width:none]",
              fade,
            )
          : "inline-flex flex-none gap-0.5"
      }
    >
      {tabs.map((tab) => {
        const selected = tab.key === active;
        return (
          <button
            key={tab.key}
            ref={(element) => {
              refs.current[tab.key] = element;
            }}
            id={`tab-${tab.key}`}
            type="button"
            role="tab"
            aria-selected={selected}
            aria-controls={`tabpanel-${tab.key}`}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(tab.key)}
            // E (O.11): a line tab as .tabs2, 10 on each side on a phone and 12 from 560, so three fit at 375.
            // Segmented is the subtab of the proef: square, a line of 2 under it, the chosen one light purple.
            className={cx(
              line
                ? cx(
                    "-mb-px inline-flex flex-none items-center gap-1.5 border-b-2 px-2.5 py-2.5 text-[14px] leading-5 whitespace-nowrap sm:px-3",
                    selected
                      ? "border-interactive font-semibold text-interactive"
                      : "border-transparent font-medium text-text-secondary hover:text-text-primary",
                  )
                : cx(
                    "inline-flex items-center gap-1.5 border-b-2 px-3.5 py-[7px] text-[13px] leading-[18px] whitespace-nowrap",
                    selected
                      ? "border-interactive bg-surface-tint-strong font-semibold text-text-primary"
                      : "border-transparent font-medium text-text-secondary hover:bg-surface-sunken hover:text-text-primary",
                  ),
              focusRing,
              "focus-visible:-outline-offset-2",
            )}
          >
            {tab.label}
            {tab.count !== undefined &&
              (line ? (
                tab.count > 0 ? (
                  <Badge count={tab.count} variant="soft" className="font-bold" />
                ) : (
                  <span className="text-[12px] text-text-muted tabular-nums">{tab.count}</span>
                )
              ) : (
                <span className="font-normal text-text-muted tabular-nums">{tab.count}</span>
              ))}
          </button>
        );
      })}
    </div>
  );

  if (!line) return list;
  // The line runs under the tabs and the end slot together, so it never stops halfway.
  return (
    <div className="flex items-stretch border-b border-border-faint">
      {list}
      {end && (
        <div className="flex flex-none items-center gap-2 pl-4">{end}</div>
      )}
    </div>
  );
}
