import { useEffect, useRef, useState } from "react";
import { useText } from "~/core/i18n/useText";
import { Section } from "~/site/blocks/Section";
import { useMediaQuery } from "~/site/motion";
import { TOUR_QUERY, clamp } from "~/site/blocks/storyMotion";
import { TourStep } from "./TourStep";
import { TourWindow } from "./TourWindow";

const STEPS = 4;
const done = [1, 1, 1, 1] as const;

/** Where the window and the text stay in view (--st in E): the middle of the screen, between 12 and 140. */
const stickyTop = { "--st": "clamp(12px, calc(50vh - 335px), 140px)" } as React.CSSProperties;

/**
 * Zo komt een project rond (#hoe, b-tour). On a large screen with motion one window stays in view while
 * you scroll: the tab, the pane and the counts follow the step. Otherwise every step has its own window in
 * the end state. Built in advance everything stands in the end state, and the heights are in CSS.
 */
export function Tour() {
  const text = useText();
  const live = useMediaQuery(TOUR_QUERY);
  const steps = useRef<Array<HTMLLIElement | null>>([]);
  const [ps, setPs] = useState<readonly number[]>(done);
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (!live) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      let now = 0;
      const next = steps.current.map((step, index) => {
        if (!step) return 1;
        const rect = step.getBoundingClientRect();
        if (rect.top < vh * 0.62) now = index;
        return clamp((vh * 0.62 - rect.top) / (rect.height * 0.8));
      });
      setPs(next);
      setActive(now);
    };
    const ask = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    ask();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => {
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [live]);

  // Standing still every step is done, whatever the scroll said before.
  const shown = live ? ps : done;
  const current = live ? active : 0;
  const total = shown.reduce((sum, p) => sum + p, 0) / STEPS;
  return (
    <Section layout="head" id="hoe" line title={text("site.home.tour.title")} lead={text("site.home.tour.lead")}>
      <div data-tour={live ? "live" : "still"} style={stickyTop} className="tour:grid tour:grid-cols-[minmax(0,4.1fr)_minmax(0,7.9fr)] tour:gap-[clamp(2rem,4.5vw,4.5rem)]">
        <ol className="m-0 list-none p-0">
          {Array.from({ length: STEPS }, (_, index) => (
            <TourStep
              key={index}
              ref={(node) => {
                steps.current[index] = node;
              }}
              index={index}
              total={STEPS}
              p={shown[index] ?? 1}
              state={index === current ? "current" : index < current ? "past" : "next"}
            />
          ))}
        </ol>
        {/* One window that follows the scroll; a copy of what the steps say, so hidden from a screen reader. */}
        <div data-tour-stage="" aria-hidden="true" className="hidden tour:block">
          <div className="sticky top-[var(--st)] rounded-[22px] bg-surface-tint p-[clamp(12px,2.6vw,30px)] ring-1 ring-inset ring-border-tint">
            <TourWindow index={current} ps={shown} live={live} />
            <div className="mx-1 mt-[18px] h-[3px] overflow-hidden rounded-[3px] bg-border-tint">
              <i data-rail="" className="block h-full origin-left bg-interactive transition-transform duration-200 ease-linear" style={{ transform: `scaleX(${total.toFixed(3)})` }} />
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}
