import { type ReactNode, useRef } from "react";
import { cx } from "~/core/ui";
import { useInView, useReducedMotion } from "~/site/motion";

export interface RevealProps {
  children: ReactNode;
  /** Milliseconds before it appears, to let items in a row follow each other. */
  delay?: number;
  /** For the box that moves, such as h-full so a tile fills its row. */
  className?: string;
}

/**
 * Appears quietly when it scrolls into view (COMPONENTS 7.2). The one place that knows about less
 * motion: with it set, and before JavaScript runs, everything stands still and is visible.
 */
export function Reveal({ children, delay = 0, className }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const inView = useInView(ref, 0.15);
  const waiting = !reduced && !inView;
  return (
    <div
      ref={ref}
      data-reveal={waiting ? "waiting" : "shown"}
      style={reduced ? undefined : { transitionDelay: `${delay}ms` }}
      className={cx(
        className,
        !reduced && "transition-[opacity,translate] duration-[600ms] ease-out",
        waiting && "translate-y-3 opacity-0",
      )}
    >
      {children}
    </div>
  );
}
