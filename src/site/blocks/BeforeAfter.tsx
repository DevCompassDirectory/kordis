import { useId, useState, type ReactNode } from "react";
import { cx, focusRing } from "~/core/ui";

// Both views stand in the same cell, so the block keeps the height of the taller one and nothing below it moves
// when you switch (no layout jumps). The one not chosen is invisible, also for a screen reader.
const stacked = "col-start-1 row-start-1 min-w-0 transition-opacity duration-300 motion-reduce:transition-none";
const hiddenView = "invisible opacity-0";

export interface BeforeAfterProps {
  /** What the switch is about, for a screen reader. */
  label: string;
  nowLabel: string;
  nextLabel: string;
  /** A small line on the right of the bar, such as Voorbeeld. */
  sample?: string;
  now: ReactNode;
  next: ReactNode;
  /** What each view shows, for a screen reader; the views themselves are pictures. */
  nowText: string;
  nextText: string;
}

/**
 * Zoals nu and Met Kordis (c-ba in home E): two buttons switch between the mess of today and the same answers
 * in Kordis. Both views are in the page, so built in advance and for search engines they are there; the one
 * that is not chosen is invisible. Without JavaScript the first view stands.
 */
export function BeforeAfter({ label, nowLabel, nextLabel, sample, now, next, nowText, nextText }: BeforeAfterProps) {
  const [view, setView] = useState<"now" | "next">("now");
  const id = useId();
  const button = (key: "now" | "next", text: string) => (
    <button
      type="button"
      aria-pressed={view === key}
      aria-controls={`${id}-${key}`}
      onClick={() => setView(key)}
      className={cx(
        "h-9 rounded-full px-4 text-[14px] font-semibold transition-colors",
        focusRing,
        view === key ? "bg-surface text-text-primary shadow-[0_1px_2px_rgba(23,21,43,0.08)]" : "text-text-secondary hover:text-text-primary",
      )}
    >
      {text}
    </button>
  );
  return (
    <div data-before-after={view} className="rounded-[22px] bg-surface-sunken p-[clamp(12px,2vw,20px)] ring-1 ring-border-subtle ring-inset">
      <div className="mb-[clamp(12px,2vw,18px)] flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label={label} className="inline-flex gap-1 rounded-full bg-surface-sunken p-1 ring-1 ring-border-default ring-inset">
          {button("now", nowLabel)}
          {button("next", nextLabel)}
        </div>
        {sample && <span className="text-[13px] text-text-muted">{sample}</span>}
      </div>
      <div className="grid">
        <div id={`${id}-now`} data-view="now" data-shown={view === "now" ? "" : undefined} className={cx(stacked, view !== "now" && hiddenView)}>
          <p className="sr-only">{nowText}</p>
          {now}
        </div>
        <div id={`${id}-next`} data-view="next" data-shown={view === "next" ? "" : undefined} className={cx(stacked, view !== "next" && hiddenView)}>
          <p className="sr-only">{nextText}</p>
          {next}
        </div>
      </div>
    </div>
  );
}
