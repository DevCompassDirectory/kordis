import { type ReactNode, useLayoutEffect, useRef } from "react";
import { cx } from "~/core/ui";

export interface StickyActionBarProps {
  /** On the left: what stands, a strong part and a grey part, such as 0 van 3 beantwoord (O.10). */
  summary?: { strong: ReactNode; muted?: ReactNode; mutedWideOnly?: boolean };
  children: ReactNode;
  /**
   * What the bar does on a wide screen. sticky: the same as on a phone (a form in the app, O.40). static: it stays
   * under the content, without the tint (a link page, O.31). hidden: it is a phone thing.
   */
  wide?: "hidden" | "static" | "sticky";
}

/**
 * The bar at the bottom of the column (COMPONENTS 5.2, O.10): it sticks 16 above the edge, in the light purple
 * of a chosen subtab, square, without a line or a shadow. On the left the summary, on the right the buttons; on a
 * phone the buttons go on to a second line. It sets its height in --sticky-bar-h, so a toast stands above it.
 * In the app only PageShell places it, through its prop bar.
 */
export function StickyActionBar({ summary, children, wide = "hidden" }: StickyActionBarProps) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const bar = ref.current;
    if (!bar) return;
    const root = document.documentElement;
    const set = () => {
      // Hidden (display none on a wide screen), the bar is no room above a toast.
      const height = bar.offsetHeight;
      root.style.setProperty("--sticky-bar-h", height > 0 ? `${height + 16}px` : "0px");
    };
    set();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(set);
    observer?.observe(bar);
    window.addEventListener("resize", set);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", set);
      root.style.removeProperty("--sticky-bar-h");
    };
  }, []);
  return (
    <div
      ref={ref}
      data-sticky-action=""
      data-sticky-wide={wide}
      className={cx(
        "sticky bottom-4 z-20 mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 bg-surface-tint-strong px-3.5 py-2.5",
        wide === "hidden" && "sm:hidden",
        wide === "static" && "sm:static sm:mt-8 sm:bg-transparent sm:p-0",
      )}
    >
      {summary && (
        <p data-sticky-summary="" className="m-0 min-w-0 flex-[1_1_12rem] text-[13.5px] leading-5">
          <span className="font-semibold text-text-primary">{summary.strong}</span>
          {summary.muted && <span className={cx("text-text-secondary", summary.mutedWideOnly && "hidden sm:inline")}> · {summary.muted}</span>}
        </p>
      )}
      <div className="ml-auto flex flex-wrap items-center justify-end gap-2">{children}</div>
    </div>
  );
}
