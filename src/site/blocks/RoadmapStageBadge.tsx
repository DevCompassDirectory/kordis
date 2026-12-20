import { useText } from "~/core/i18n/useText";
import type { RoadmapStage } from "~/core/status/enums";
import { statusLabelKey } from "~/core/status/labels";
import { cx } from "~/core/ui";

export interface RoadmapStageBadgeProps {
  stage: RoadmapStage;
  /** In the opening of a page it has the size of every label there (HeroLabel). */
  size?: "sm" | "hero";
}

/** The size of a label in the opening of a page: the stage of a module, or a line such as Gratis. */
export const heroLabelSize = "rounded-full px-3.5 py-1.5 text-[15px] leading-5";

// DESIGN-SITE 6: the four stages differ in word and in form, never in green, orange or red.
const forms: Record<RoadmapStage, string> = {
  available: "border border-interactive bg-interactive text-on-interactive",
  building: "border border-interactive bg-interactive-subtle text-interactive",
  next: "border border-interactive bg-transparent text-interactive",
  later: "border border-dashed border-border-strong bg-transparent text-text-muted",
};

export function RoadmapStageBadge({ stage, size = "sm" }: RoadmapStageBadgeProps) {
  const text = useText();
  return (
    <span
      data-stage={stage}
      className={cx(
        "inline-flex items-center font-semibold whitespace-nowrap",
        size === "hero" ? heroLabelSize : "rounded-sm px-[9px] py-[3px] text-[12px] leading-4",
        forms[stage],
      )}
    >
      {text(statusLabelKey.roadmap_stage[stage])}
    </span>
  );
}
