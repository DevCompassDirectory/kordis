import { useState } from "react";
import { cx, focusRing } from "~/core/ui";

// Two bars per group, such as bezet against nodig per week (COMPONENTS 4, first used by E1 in D.7c). Drawn
// with the tokens and without a package: the first bar in the colour of the buttons, the second in lila, light
// lines behind, the labels in the muted text. Works in light and dark. Never green or orange. Planned but not
// confirmed is striped, on top of the first bar (O.41). Each group gets a name for a screen reader, and the bars
// have a title for the mouse.
export interface PairedBarChartProps {
  groups: Array<{
    key: string;
    label: string;
    first: number;
    /** Planned and not confirmed yet: striped, on top of first. */
    tentative?: number;
    second: number;
    title: string;
    /** The figures of the group, in a small card on hover, focus or tap. Never the only place of something to act on. */
    detail?: { title: string; note?: string; rows: Array<{ label: string; value: number }> };
  }>;
  /** The names of the two bars, for the legend. */
  firstLabel: string;
  tentativeLabel?: string;
  secondLabel: string;
  /** What the chart shows, for a screen reader. */
  label: string;
}

/** More groups than this: every second label, so they never run into each other. */
const LABELS = 8;

function niceMax(value: number): number {
  if (value <= 4) return 4;
  const step = 10 ** Math.floor(Math.log10(value));
  const nice = Math.ceil(value / (step / 2)) * (step / 2);
  return nice;
}

export function PairedBarChart({ groups, firstLabel, tentativeLabel, secondLabel, label }: PairedBarChartProps) {
  const max = niceMax(Math.max(0, ...groups.flatMap((g) => [g.first + (g.tentative ?? 0), g.second])));
  const ticks = [max, (max * 3) / 4, max / 2, max / 4, 0];
  const [open, setOpen] = useState<string | null>(null);
  const crowded = groups.length > LABELS;
  const share = (v: number) => `${Math.min(100, (v / max) * 100)}%`;
  return (
    <figure className="m-0 flex flex-col gap-3" data-chart="paired-bars">
      <figcaption className="flex flex-wrap items-center gap-x-[18px] gap-y-1 text-[13px] leading-[18px] text-text-secondary">
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="size-[9px] rounded-[3px] bg-interactive" />
          {firstLabel}
        </span>
        {tentativeLabel && (
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="bg-tentative size-[9px] rounded-[3px]" />
            {tentativeLabel}
          </span>
        )}
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="size-[9px] rounded-[3px] bg-chart-needed" />
          {secondLabel}
        </span>
        <span className="sr-only">{label}</span>
      </figcaption>
      <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-2">
        <div aria-hidden="true" className="flex h-40 flex-col justify-between text-right text-[11px] leading-none text-text-muted tabular-nums">
          {ticks.map((t) => (
            <span key={t}>{Math.round(t)}</span>
          ))}
        </div>
        <div className="relative h-40">
          <div aria-hidden="true" className="absolute inset-0 flex flex-col justify-between">
            {ticks.map((t) => (
              <span key={t} className="block h-px bg-border-subtle" />
            ))}
          </div>
          <ul className={cx("relative m-0 flex h-full list-none items-end justify-around p-0", crowded ? "gap-1" : "gap-2")}>
            {groups.map((g, index) => (
              <li
                key={g.key}
                className={cx("relative flex h-full min-w-0 flex-1 items-end justify-center gap-1 rounded-md", g.detail && "hover:bg-interactive-subtle", focusRing)}
                {...(g.detail
                  ? {
                      tabIndex: 0,
                      onMouseEnter: () => setOpen(g.key),
                      onMouseLeave: () => setOpen(null),
                      onFocus: () => setOpen(g.key),
                      onBlur: () => setOpen(null),
                      onKeyDown: (event) => event.key === "Escape" && setOpen(null),
                    }
                  : { title: g.title })}
              >
                <span className="sr-only">{g.title}</span>
                <span aria-hidden="true" className="flex h-full w-full max-w-5 flex-col justify-end">
                  {g.tentative ? <span data-bar="tentative" className="bg-tentative block rounded-t-[5px]" style={{ height: share(g.tentative) }} /> : null}
                  <span
                    data-bar="first"
                    className={g.tentative ? "block bg-interactive" : "block rounded-t-[5px] bg-interactive"}
                    style={{ height: share(g.first) }}
                  />
                </span>
                <span aria-hidden="true" className="block w-full max-w-5 rounded-t-[5px] bg-chart-needed" style={{ height: share(g.second) }} />
                {g.detail && open === g.key && (
                  // Beside the bars and inside the chart, so the card around it never cuts it off.
                  <div
                    data-chart-detail=""
                    className={cx(
                      "pointer-events-none absolute top-0 z-10 w-40 rounded-md border border-border-subtle bg-surface-raised px-3 py-2 text-[12px] leading-[18px] shadow-md",
                      index < groups.length / 2 ? "left-full" : "right-full",
                    )}
                  >
                    <p className="m-0 font-semibold">{g.detail.title}</p>
                    {g.detail.note && <p className="m-0 text-text-muted">{g.detail.note}</p>}
                    <dl className="m-0 mt-1">
                      {g.detail.rows.map((row) => (
                        <div key={row.label} className="flex justify-between gap-3">
                          <dt className="text-text-secondary">{row.label}</dt>
                          <dd className="m-0 font-semibold tabular-nums">{row.value}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>
        <span />
        <div aria-hidden="true" className={cx("mt-1.5 flex justify-around text-[11px] leading-none text-text-muted", crowded ? "gap-1" : "gap-2")}>
          {groups.map((g, index) => (
            <span key={g.key} className={cx("flex min-w-0 flex-1 justify-center", crowded ? "whitespace-nowrap" : "truncate")}>
              {crowded && index % 2 === 1 ? null : g.label}
            </span>
          ))}
        </div>
      </div>
    </figure>
  );
}
