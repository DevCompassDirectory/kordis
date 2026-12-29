import type { Ref } from "react";
import { useText } from "~/core/i18n/useText";
import { cx } from "~/core/ui";
import { TourWindow } from "./TourWindow";

/** When the three points of each step light up, as a share of the step (data-at in E). */
export const beats: Record<number, [number, number, number]> = {
  0: [0.08, 0.32, 0.7],
  1: [0.05, 0.2, 0.62],
  2: [0.08, 0.5, 0.86],
  3: [0.05, 0.56, 0.76],
};

export interface TourStepProps {
  index: number;
  total: number;
  p: number;
  state: "current" | "past" | "next";
  ref?: Ref<HTMLLIElement>;
}

/**
 * One step of the tour (b-step): the text with its three points, and its own window in the end state.
 * When the tour follows the scroll the own window is hidden, the step is 125vh high and its text stays in view.
 */
export function TourStep({ index, total, p, state, ref }: TourStepProps) {
  const text = useText();
  const step = index + 1;
  return (
    <li
      ref={ref}
      data-step={step}
      data-state={state}
      className={cx(
        "mb-[clamp(3.5rem,7vw,5.5rem)] grid items-start gap-[clamp(1.5rem,4vw,3.5rem)] last:mb-0 min-[861px]:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]",
        "tour:mb-0 tour:block tour:min-h-[125vh] tour:last:min-h-[105vh]",
      )}
    >
      <div
        className={cx(
          "max-w-[44ch] tour:sticky tour:top-[calc(var(--st)+30px)] tour:transition-opacity tour:duration-[450ms]",
          state === "current" ? "tour:opacity-100" : state === "past" ? "tour:opacity-0" : "tour:opacity-[.28]",
        )}
      >
        <span className={cx("mb-2 block border-t pt-3 text-[14px] font-[550] text-text-muted", state === "current" ? "border-border-subtle tour:border-interactive tour:text-text-secondary" : "border-border-subtle")}>
          {text("site.home.tour.step", { step, total })}
        </span>
        <h3 className="m-0 mb-[0.6rem] text-[clamp(1.6rem,2.4vw,2.1rem)] leading-[1.15] font-semibold tracking-[-0.024em]">{text(`site.home.tour.${step}.title` as "site.home.tour.1.title")}</h3>
        <p className="m-0 text-[16.5px] leading-[1.6] text-text-secondary">{text(`site.home.tour.${step}.body` as "site.home.tour.1.body")}</p>
        <ul className="m-0 mt-[22px] grid list-none gap-2.5 p-0 text-[15.5px]">
          {beats[index]!.map((at, beat) => {
            const on = p >= at;
            return (
              <li
                key={beat}
                data-on={on ? "" : undefined}
                className={cx(
                  "flex items-baseline gap-[11px] transition-colors duration-300 before:size-[9px] before:flex-none before:-translate-y-px before:rounded-full before:transition-[background-color,box-shadow] before:duration-300",
                  on ? "before:bg-interactive" : "text-text-muted before:shadow-[inset_0_0_0_1.5px_var(--color-text-muted)]",
                )}
              >
                {text(`site.home.tour.${step}.beat.${beat + 1}` as "site.home.tour.1.beat.1")}
              </li>
            );
          })}
        </ul>
      </div>
      {/* Its own window, when the tour does not follow the scroll. The text beside it says what it shows. */}
      <div aria-hidden="true" className="min-w-0 rounded-[22px] bg-surface-tint p-[clamp(12px,2.6vw,30px)] ring-1 ring-inset ring-border-tint tour:hidden">
        <TourWindow index={index} ps={[1, 1, 1, 1]} live={false} />
      </div>
    </li>
  );
}
