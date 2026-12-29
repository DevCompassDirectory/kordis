import { type ReactNode, useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import type { RoadmapStage } from "~/core/status/enums";
import { cx, focusRing } from "~/core/ui";
import { useInView, useReducedMotion } from "~/site/motion";
import { body, h3 } from "./heading";
import { RoadmapStageBadge } from "./RoadmapStageBadge";

export interface TimelineItem {
  key: string;
  title: string;
  body: ReactNode;
  /** Only in a roadmap. There is no field for a date: a stage never has one (COMPONENTS 7.2). */
  stage?: RoadmapStage;
  href?: string;
  /** The functions under a module. */
  children?: Array<{ title: string; body: string }>;
  media?: ReactNode;
}

export interface TimelineProps {
  variant: "steps" | "roadmap";
  items: TimelineItem[];
  /** The word of the link to an item, such as Lees meer. */
  moreLabel?: string;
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

function Roadmap({ items, moreLabel }: { items: TimelineItem[]; moreLabel?: string }) {
  return (
    <ol className="m-0 flex list-none flex-col p-0">
      {items.map((item) => {
        const later = item.stage === "later";
        return (
          <li
            key={item.key}
            data-stage={item.stage}
            // E (B.6): a thin line down the side with a point per module, no cards.
            className={cx(
              "relative grid gap-6 pb-12 pl-9 last:pb-0 md:grid-cols-[1fr_1.1fr]",
              "before:absolute before:top-3 before:bottom-0 before:left-[7px] before:w-px before:bg-border-subtle last:before:hidden",
            )}
          >
            <span
              aria-hidden="true"
              data-point=""
              className={cx(
                "absolute top-[5px] left-0 size-[15px] rounded-full border",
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
              {item.children && item.children.length > 0 && (
                <ul className="m-0 mt-4 grid list-none gap-2.5 p-0">
                  {item.children.map((child) => (
                    <li key={child.title} className="relative pl-[22px] text-[15px] leading-[1.6] text-text-secondary before:absolute before:top-[0.75em] before:left-0 before:h-0.5 before:w-2.5 before:bg-interactive">
                      <strong className="font-semibold text-text-primary">{child.title}</strong> {child.body}
                    </li>
                  ))}
                </ul>
              )}
              {item.href && moreLabel && (
                <Link to={item.href} className={cx("mt-4 inline-block rounded-sm text-[15px] font-semibold no-underline", focusRing)}>
                  {moreLabel}
                </Link>
              )}
            </div>
            {/* What comes later has no picture (DESIGN-SITE 6). */}
            {item.media && !later && <div className="min-w-0">{item.media}</div>}
          </li>
        );
      })}
    </ol>
  );
}

/** One block with two uses: the four steps of a job on Home, and the product on Functies (COMPONENTS 7.2). */
export function Timeline({ variant, items, moreLabel }: TimelineProps) {
  return variant === "steps" ? <Steps items={items} /> : <Roadmap items={items} moreLabel={moreLabel} />;
}
