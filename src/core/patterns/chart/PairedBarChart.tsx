// Two bars per group, such as bezet against nodig per week (COMPONENTS 4, first used by E1 in D.7c). Drawn
// with the tokens and without a package: the first bar in the colour of the buttons, the second in lila, light
// lines behind, the labels in the muted text. Works in light and dark. Never green or orange. Each group gets a
// name for a screen reader, and the bars have a title for the mouse.
export interface PairedBarChartProps {
  groups: Array<{
    key: string;
    label: string;
    first: number;
    second: number;
    title: string;
  }>;
  /** The names of the two bars, for the legend. */
  firstLabel: string;
  secondLabel: string;
  /** What the chart shows, for a screen reader. */
  label: string;
}

function niceMax(value: number): number {
  if (value <= 4) return 4;
  const step = 10 ** Math.floor(Math.log10(value));
  const nice = Math.ceil(value / (step / 2)) * (step / 2);
  return nice;
}

export function PairedBarChart({
  groups,
  firstLabel,
  secondLabel,
  label,
}: PairedBarChartProps) {
  const max = niceMax(
    Math.max(0, ...groups.flatMap((g) => [g.first, g.second])),
  );
  const ticks = [max, (max * 3) / 4, max / 2, max / 4, 0];
  const share = (v: number) => `${Math.min(100, (v / max) * 100)}%`;
  return (
    <figure className="m-0 flex flex-col gap-3" data-chart="paired-bars">
      <figcaption className="flex flex-wrap items-center gap-4 text-[12px] leading-4 text-text-secondary">
        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="size-2 rounded-full bg-interactive"
          />
          {firstLabel}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="size-2 rounded-full bg-accent-lila-fg/40"
          />
          {secondLabel}
        </span>
        <span className="sr-only">{label}</span>
      </figcaption>
      <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-2">
        <div
          aria-hidden="true"
          className="flex h-40 flex-col justify-between text-right text-[11px] leading-none text-text-muted tabular-nums"
        >
          {ticks.map((t) => (
            <span key={t}>{Math.round(t)}</span>
          ))}
        </div>
        <div className="relative h-40">
          <div
            aria-hidden="true"
            className="absolute inset-0 flex flex-col justify-between"
          >
            {ticks.map((t) => (
              <span key={t} className="block h-px bg-border-subtle" />
            ))}
          </div>
          <ul className="relative m-0 flex h-full list-none items-end justify-around gap-2 p-0">
            {groups.map((g) => (
              <li
                key={g.key}
                className="flex h-full min-w-0 flex-1 items-end justify-center gap-1"
                title={g.title}
              >
                <span className="sr-only">{g.title}</span>
                <span
                  aria-hidden="true"
                  className="block w-full max-w-5 rounded-t-[4px] bg-interactive"
                  style={{ height: share(g.first) }}
                />
                <span
                  aria-hidden="true"
                  className="block w-full max-w-5 rounded-t-[4px] bg-accent-lila-fg/40"
                  style={{ height: share(g.second) }}
                />
              </li>
            ))}
          </ul>
        </div>
        <span />
        <div
          aria-hidden="true"
          className="mt-1.5 flex justify-around gap-2 text-[11px] leading-none text-text-muted"
        >
          {groups.map((g) => (
            <span key={g.key} className="min-w-0 flex-1 truncate text-center">
              {g.label}
            </span>
          ))}
        </div>
      </div>
    </figure>
  );
}
