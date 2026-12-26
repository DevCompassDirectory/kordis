// A line over days (COMPONENTS 4, first used by T4). Drawn in SVG with the tokens, without a package: the
// line in the colour of the buttons, light lines behind, the days in the muted text. Works in light and
// dark. Never green or orange. A screen reader gets every day as text.
import { formatDay } from "~/core/i18n/format";

export interface LineChartProps {
  data: Array<{ day: string; views: number }>;
  /** What the chart shows, for a screen reader. */
  label: string;
}

const width = 640;
const height = 180;
const pad = { top: 12, right: 8, bottom: 24, left: 32 };

function niceMax(value: number): number {
  if (value <= 4) return 4;
  const step = 10 ** Math.floor(Math.log10(value));
  return Math.ceil(value / step) * step;
}

export function LineChart({ data, label }: LineChartProps) {
  const max = niceMax(Math.max(...data.map((d) => d.views)));
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;
  const x = (i: number) =>
    pad.left +
    (data.length === 1 ? innerW / 2 : (i * innerW) / (data.length - 1));
  const y = (v: number) => pad.top + innerH - (v / max) * innerH;
  const line = data
    .map(
      (d, i) =>
        `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(d.views).toFixed(1)}`,
    )
    .join(" ");
  const ticks = [0, max / 2, max];
  const labels =
    data.length <= 7
      ? data.map((_, i) => i)
      : [0, Math.floor((data.length - 1) / 2), data.length - 1];
  const total = data.reduce((sum, d) => sum + d.views, 0);

  return (
    <figure>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={label}
        className="h-auto w-full"
      >
        {ticks.map((t) => (
          <g key={t}>
            <line
              x1={pad.left}
              x2={width - pad.right}
              y1={y(t)}
              y2={y(t)}
              className="stroke-border-subtle"
              strokeWidth={1}
            />
            <text
              x={pad.left - 6}
              y={y(t) + 4}
              textAnchor="end"
              className="fill-text-muted text-[11px] tabular-nums"
            >
              {t}
            </text>
          </g>
        ))}
        <path
          d={line}
          fill="none"
          className="stroke-interactive"
          strokeWidth={2}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {data.length <= 31 &&
          data.map((d, i) => (
            <circle
              key={d.day}
              cx={x(i)}
              cy={y(d.views)}
              r={2.5}
              className="fill-interactive"
            />
          ))}
        {labels.map((i) => (
          <text
            key={i}
            x={x(i)}
            y={height - 6}
            textAnchor={
              i === 0 ? "start" : i === data.length - 1 ? "end" : "middle"
            }
            className="fill-text-muted text-[11px]"
          >
            {formatDay(data[i]!.day)}
          </text>
        ))}
      </svg>
      <figcaption className="sr-only">
        {data.map((d) => `${formatDay(d.day)}: ${d.views}`).join(", ")} ({total}
        )
      </figcaption>
    </figure>
  );
}
