import { useRef } from "react";
import { useText } from "~/core/i18n/useText";
import { cx } from "~/core/ui";
import { useInView, useReducedMotion } from "~/site/motion";

// A sketch of the planning board: a week, a few people, shifts as bars, one gap and one clash.
// Shapes only, no words: the one text is the label that it is a sketch (DESIGN-SITE 6, A01 3).
// With `animate` the board fills shift by shift once in view; with less motion it is full at once.
const days = [0, 1, 2, 3, 4];
const rows: Array<Array<"shift" | "gap" | "clash" | null>> = [
  ["shift", "shift", "shift", null, null],
  [null, "shift", "shift", "shift", "shift"],
  ["shift", "clash", null, "shift", null],
  [null, null, "gap", "gap", "shift"],
];
const cell = {
  shift: "bg-interactive-subtle border border-interactive/40",
  gap: "border border-dashed border-border-strong",
  clash: "bg-interactive-subtle border-2 border-interactive",
};

export function PlanningSketch({ animate = false }: { animate?: boolean }) {
  const text = useText();
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const inView = useInView(ref, 0.4);
  const moving = animate && !reduced;
  const filled = !moving || inView;
  let order = 0;
  return (
    <figure ref={ref} data-sketch="" data-filled={filled || undefined} className="m-0 min-w-0 rounded-xl border border-dashed border-border-default bg-surface-raised p-[18px]">
      <div aria-hidden="true" className="grid grid-cols-[48px_repeat(5,1fr)] gap-1.5">
        <span />
        {days.map((day) => (
          <span key={day} className="mx-auto h-1.5 w-6 rounded-full bg-border-default" />
        ))}
        {rows.map((row, index) => (
          <div key={index} className="contents">
            <span className="h-[22px] self-center rounded-full bg-border-subtle" />
            {row.map((kind, day) => {
              if (!kind) return <span key={day} className="h-[22px]" />;
              const delay = order++ * 110;
              return (
                <span
                  key={day}
                  style={moving ? { transitionDelay: `${delay}ms` } : undefined}
                  className={cx(
                    "h-[22px] rounded-[5px]",
                    cell[kind],
                    moving && "origin-left transition-[opacity,scale] duration-300 ease-out",
                    !filled && "scale-x-0 opacity-0",
                  )}
                />
              );
            })}
          </div>
        ))}
      </div>
      <figcaption className="mt-3.5 text-[12px] text-text-muted">{text("site.example.sketch")}</figcaption>
    </figure>
  );
}
