import { useText } from "~/core/i18n/useText";
import type { DossierOutcome } from "~/core/status/enums";
import { statusLabelKey } from "~/core/status/labels";
import { cx } from "~/core/ui";

export interface OutcomePillProps {
  outcome: DossierOutcome;
  size?: "md" | "lg";
}

const colours: Record<DossierOutcome, string> = {
  independent:
    "border-outcome-independent-br bg-outcome-independent-bg text-outcome-independent-fg",
  attention:
    "border-outcome-attention-br bg-outcome-attention-bg text-outcome-attention-fg",
  doubt: "border-outcome-doubt-br bg-outcome-doubt-bg text-outcome-doubt-fg",
};

const sizes = {
  md: "h-[26px] gap-[7px] pr-3 pl-2.5 text-[13px]",
  lg: "h-8 gap-[7px] pr-4 pl-[13px] text-[15px]",
};

/**
 * The outcome of a dossier: the only place with green and orange (COMPONENTS 3.2). It never stands
 * alone: the grounds are next to it or one click further (OutcomeSummary).
 */
export function OutcomePill({ outcome, size = "md" }: OutcomePillProps) {
  const text = useText();
  return (
    <span
      data-outcome={outcome}
      className={cx(
        "inline-flex items-center rounded-full border leading-none font-medium",
        colours[outcome],
        sizes[size],
      )}
    >
      <span
        aria-hidden="true"
        className="size-[7px] flex-none rounded-full bg-current"
      />
      {text(statusLabelKey.dossier_outcome[outcome])}
    </span>
  );
}
