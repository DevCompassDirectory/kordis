import { useText } from "~/core/i18n/useText";
import type { RoadmapStage } from "~/core/status/enums";
import { statusLabelKey } from "~/core/status/labels";
import { cx } from "~/core/ui";

export interface RoadmapStageBadgeProps {
  stage: RoadmapStage;
}

// DESIGN-SITE 6: the four stages differ in word and in form, never in green, orange or red.
const forms: Record<RoadmapStage, string> = {
  available: "border border-interactive bg-interactive text-on-interactive",
  building: "border border-interactive bg-interactive-subtle text-interactive",
  next: "border border-interactive bg-transparent text-interactive",
  later: "border border-dashed border-border-strong bg-transparent text-text-muted",
};

export function RoadmapStageBadge({ stage }: RoadmapStageBadgeProps) {
  const text = useText();
  return (
    <span
      data-stage={stage}
      className={cx("inline-flex items-center rounded-sm px-[9px] py-[3px] text-[12px] leading-4 font-semibold whitespace-nowrap", forms[stage])}
    >
      {text(statusLabelKey.roadmap_stage[stage])}
    </span>
  );
}
