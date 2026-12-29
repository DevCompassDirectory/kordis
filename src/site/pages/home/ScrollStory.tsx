import { type ReactNode, useRef } from "react";
import { cx } from "~/core/ui";
import { siteWrap } from "~/site/blocks/Section";
import { useScrollStory } from "./play";

export interface ScrollStoryProps {
  id: string;
  labelledBy: string;
  /** The height of the run while it follows the scroll, such as 300vh. */
  run: "300vh" | "330vh";
  line?: boolean;
  children: (story: { live: boolean; p: number }) => ReactNode;
}

/**
 * A section that follows the scroll (f-sc in home-F). On a large screen with motion, and only when the
 * content fits in the screen, it stays in view while you scroll through a tall run. Otherwise it is an
 * ordinary section in its end state, and its parts build up when they come into view.
 */
export function ScrollStory({ id, labelledBy, run, line, children }: ScrollStoryProps) {
  const runRef = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const { live, p } = useScrollStory(runRef, content);
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      data-story={live ? "live" : "still"}
      className={cx(!live && "py-[clamp(4.5rem,9vw,8rem)]", line && "border-t border-border-subtle")}
    >
      <div ref={runRef} className="relative" style={live ? { height: run } : undefined}>
        <div className={cx(live && "sticky top-0 flex h-screen items-center overflow-hidden")}>
          <div ref={content} className={cx(siteWrap, "w-full")}>
            {children({ live, p })}
          </div>
        </div>
      </div>
    </section>
  );
}
