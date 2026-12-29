import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useText } from "~/core/i18n/useText";
import { SiteWindow } from "~/site/examples/SiteWindow";
import { eProject } from "~/site/examples/fixtures";
import { PlanPane } from "~/site/pages/home/panes";
import { useInView, useReducedMotion } from "~/site/motion";

/** How long the places take to fill once the window is in view. */
const FILL_MS = 2600;

const noSubscription = () => () => {};

/**
 * The opening of Planning (O.20): Inplannen of Festival Zuid, where the open places fill when the window
 * comes into view, first Voorlopig and then Vast, with the count under it. With less motion, and before
 * JavaScript runs, it stands filled.
 */
export function PlanHero() {
  const text = useText();
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const inView = useInView(ref, 0.3);
  // True once the page runs in the browser: before that, and in the built page, it stands filled.
  const hydrated = useSyncExternalStore(
    noSubscription,
    () => true,
    () => false,
  );
  const [share, setShare] = useState<number | null>(null);
  const done = useRef(false);

  // Empty until it is seen, then it fills once.
  useEffect(() => {
    if (reduced || !inView || done.current) return;
    const begin = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const next = Math.min(1, (now - begin) / FILL_MS);
      setShare(next);
      if (next >= 1) done.current = true;
      if (next < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [inView, reduced]);

  const p = reduced || !hydrated ? 1 : (share ?? 0);

  return (
    <div ref={ref} data-plan-hero="" data-p={p === 1 ? "done" : "filling"}>
      <SiteWindow title={eProject.name} label={text("site.planning.hero.label")} side="projects">
        <PlanPane p={p} live={!reduced} />
      </SiteWindow>
    </div>
  );
}
