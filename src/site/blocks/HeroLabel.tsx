import type { ReactNode } from "react";
import { cx } from "~/core/ui";
import { heroLabelSize } from "./RoadmapStageBadge";

/**
 * A label under the title of the opening that is not a stage, such as Gratis, en dat blijft zo. It has
 * the size and the form of the stage of a module in the opening, so every opening has one kind of label.
 */
export function HeroLabel({ children, ...data }: { children: ReactNode } & Record<`data-${string}`, string>) {
  return (
    <span
      {...data}
      className={cx("inline-flex items-center border border-interactive bg-interactive-subtle font-semibold text-interactive", heroLabelSize)}
    >
      {children}
    </span>
  );
}
