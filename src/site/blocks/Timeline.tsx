import { type ReactNode, useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import type { RoadmapStage } from "~/core/status/enums";
import { Disclosure, cx, focusRing } from "~/core/ui";
import { useInView, useReducedMotion } from "~/site/motion";
import { body, h3 } from "./heading";
import { RoadmapStageBadge } from "./RoadmapStageBadge";

export interface TimelineChild {
  title: string;
  /** A later module only has the names of its functions (ARCHITECTUUR 3.19). */
  body?: string;
  /** The anchor of the function on the page of its module. */
  href?: string;
}

export interface TimelineItem {
  key: string;
  /** The anchor of the item on the page, such as planning on Functies. Never changes once it is on the site. */
  id?: string;
  title: string;
  body: ReactNode;
  /** Only in a roadmap. There is no field for a date: a stage never has one (COMPONENTS 7.2). */
  stage?: RoadmapStage;
  href?: string;
  /** The functions under a module. */
  children?: TimelineChild[];
  media?: ReactNode;
}

export interface TimelineProps {
  variant: "steps" | "roadmap";
  items: TimelineItem[];
  /** The word of the link to an item, such as Lees meer. */
  moreLabel?: string;
  /** On a phone the functions of a later module fold in behind this button, such as Toon de functies (A02 5). */
  foldLabel?: string;
}

const STEP_MS = 1800;

/** The steps light up one by one once the timeline is in view, and then stay lit (DESIGN-SITE 7). */
function useLitSteps(count: number, ref: React.RefObject<HTMLElement | null>): number {
  const reduced = useReducedMotion();
  const inView = useInView(ref, 0.4);
  const [lit, setLit] = useState(1);
  useEffect(() => {
    if (reduced || !inView || lit >= count) return;
    const timer = window.setTimeout(() => setLit((value) => value + 1), STEP_MS);
    return () => window.clearTimeout(timer);
  }, [reduced, inView, lit, count]);
  return reduced ? count : lit;
}

function Steps({ items }: { items: TimelineItem[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const lit = useLitSteps(items.length, ref);
  return (
    <ol
      ref={ref}
      className="relative m-0 grid list-none gap-5 p-0 sm:grid-cols-2 lg:grid-cols-4 lg:before:absolute lg:before:inset-x-0 lg:before:top-4 lg:before:h-px lg:before:bg-border-subtle"
    >
      {items.map((item, index) => {
        const on = index < lit;
        return (
          <li key={item.key} data-lit={on || undefined} className="relative pt-[52px]">
            <span
              aria-hidden="true"
              className={cx(
                // E (B.6): thin lines, a small round number on the line.
                "absolute top-0 left-0 grid size-8 place-items-center rounded-full border text-[13px] font-semibold transition-colors duration-300",
                on ? "border-interactive bg-interactive text-on-interactive" : "border-border-default bg-surface text-text-muted",
              )}
            >
              {index + 1}
            </span>
            <h3 className={h3}>{item.title}</h3>
            <div className={cx(body, "mt-2")}>{item.body}</div>
            {item.media && <div className="mt-4">{item.media}</div>}
          </li>
        );
      })}
    </ol>
  );
}

function Functions({ items, later }: { items: TimelineChild[]; later: boolean }) {
  if (later) {
    // Only the names, quiet, and no links: nothing here can be used yet.
    return (
      <ul className="m-0 flex list-none flex-wrap gap-x-4 gap-y-1.5 p-0">
        {items.map((child) => (
          <li key={child.title} className="text-[14.5px] leading-[1.55] text-text-muted">
            {child.title}
          </li>
        ))}
      </ul>
    );
  }
  return (
    // The list with lines of E (B.14): a line between the functions, the name and one sentence.
    <ul className="m-0 list-none border-t border-border-subtle p-0">
      {items.map((child) => (
        <li key={child.title} data-function="" className="border-b border-border-subtle py-3 text-[15px] leading-[1.6] text-text-secondary">
          {child.href ? (
            <Link to={child.href} className={cx("rounded-sm font-semibold text-text-primary no-underline hover:text-interactive", focusRing)}>
              {child.title}
            </Link>
          ) : (
            <strong className="font-semibold text-text-primary">{child.title}</strong>
          )}
          {child.body && <span className="mt-0.5 block">{child.body}</span>}
        </li>
      ))}
    </ul>
  );
}

/**
 * How far the line of the roadmap is drawn, from 0 to 1: it follows the scroll, up to a little below the
 * middle of the screen. With less motion, and before JavaScript runs, it is drawn whole.
 */
function useLineDrawn(ref: React.RefObject<HTMLOListElement | null>): { drawn: number; end: number | undefined } {
  const reduced = useReducedMotion();
  const [drawn, setDrawn] = useState(1);
  const [end, setEnd] = useState<number>();
  useEffect(() => {
    const list = ref.current;
    if (reduced || !list) {
      setDrawn(1);
      return;
    }
    const follow = () => {
      const rect = list.getBoundingClientRect();
      // The line ends at the point of the last item, not under its text.
      const last = list.lastElementChild as HTMLElement | null;
      setEnd(last ? last.offsetTop : undefined);
      setDrawn(Math.min(1, Math.max(0, (window.innerHeight * 0.6 - rect.top) / Math.max(1, rect.height))));
    };
    follow();
    window.addEventListener("scroll", follow, { passive: true });
    window.addEventListener("resize", follow);
    return () => {
      window.removeEventListener("scroll", follow);
      window.removeEventListener("resize", follow);
    };
  }, [reduced, ref]);
  return { drawn, end };
}

function Roadmap({ items, moreLabel, foldLabel }: { items: TimelineItem[]; moreLabel?: string; foldLabel?: string }) {
  const ref = useRef<HTMLOListElement>(null);
  const { drawn, end } = useLineDrawn(ref);
  return (
    <ol ref={ref} data-drawn={drawn === 1 ? "whole" : "part"} className="relative m-0 flex list-none flex-col p-0">
      {/* The line that follows the scroll, over the thin line of every item. */}
      <span
        aria-hidden="true"
        data-line-drawn=""
        className="pointer-events-none absolute top-3 left-[6.5px] w-[2px] origin-top rounded-full bg-text-muted"
        style={{ height: end === undefined ? 0 : end, transform: `scaleY(${drawn})` }}
      />
      {items.map((item, index) => {
        const later = item.stage === "later";
        const reached = items.length < 2 || drawn >= index / (items.length - 1) - 0.001;
        return (
          <li
            key={item.key}
            id={item.id}
            data-module={item.key}
            data-stage={item.stage}
            // E (B.6): a thin line down the side with a point per module, no cards.
            className={cx(
              "relative grid scroll-mt-8 gap-x-[clamp(2rem,5vw,4.5rem)] gap-y-5 pb-14 pl-9 last:pb-0 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]",
              "before:absolute before:top-3 before:bottom-0 before:left-[7px] before:w-px before:bg-border-subtle last:before:hidden",
            )}
          >
            <span
              aria-hidden="true"
              data-point=""
              data-reached={reached ? "" : undefined}
              className={cx(
                "absolute top-[5px] left-0 z-[1] size-[15px] rounded-full border transition-[box-shadow,scale] duration-300",
                reached && "border-solid border-text-muted shadow-[0_0_0_4px_var(--color-surface-sunken)]",
                item.stage === "available"
                  ? "border-interactive bg-interactive"
                  : later
                    ? "border-dashed border-border-strong bg-surface"
                    : "border-interactive bg-surface",
              )}
            />
            <div className="min-w-0">
              {item.stage && <RoadmapStageBadge stage={item.stage} />}
              <h3 className={cx(h3, "mt-3", later && "text-text-secondary")}>{item.title}</h3>
              <div className={cx(body, "mt-2")}>{item.body}</div>
              {item.href && moreLabel && (
                <Link to={item.href} className={cx("mt-4 inline-block rounded-sm text-[15px] font-semibold no-underline", focusRing)}>
                  {moreLabel}
                </Link>
              )}
            </div>
            {item.children && item.children.length > 0 && (
              <div className="min-w-0">
                {later && foldLabel ? (
                  <>
                    <div className="sm:hidden">
                      <Disclosure summary={foldLabel}>
                        <Functions items={item.children} later />
                      </Disclosure>
                    </div>
                    <div className="hidden sm:block">
                      <Functions items={item.children} later />
                    </div>
                  </>
                ) : (
                  <Functions items={item.children} later={later} />
                )}
              </div>
            )}
            {/* What comes later has no picture (DESIGN-SITE 6). */}
            {item.media && !later && !item.children?.length && <div className="min-w-0">{item.media}</div>}
          </li>
        );
      })}
    </ol>
  );
}

/** One block with two uses: the four steps of a job on Home, and the product on Functies (COMPONENTS 7.2). */
export function Timeline({ variant, items, moreLabel, foldLabel }: TimelineProps) {
  return variant === "steps" ? <Steps items={items} /> : <Roadmap items={items} moreLabel={moreLabel} foldLabel={foldLabel} />;
}
