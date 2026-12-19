import { Link } from "react-router";
import { useText } from "~/core/i18n/useText";
import type { DossierOutcome } from "~/core/status/enums";
import { OutcomePill } from "~/core/patterns/status/OutcomePill";
import type { Assessment, SourceRef, ViewpointDirection } from "~/core/patterns/types";
import { Attribution } from "./Attribution";
import { outcomeSentence } from "./outcomeSentence";
import { SourceNote } from "./SourceNote";

export interface OutcomeSummaryProps {
  outcome: DossierOutcome;
  viewpoints: ViewpointDirection[];
  /** All roles of the job. */
  roles: string[];
  /** The version of the questions. */
  source: SourceRef;
  assessment: Assessment;
  detailHref?: string;
  size?: "md" | "lg";
  /** For a test or an example. */
  timeZone?: string;
}

/**
 * The outcome with its grounds (COMPONENTS 4.1): the pill, the fixed sentence, the viewpoints by
 * name, the link, the source, and who locked it. A count in words, never a number of viewpoints.
 */
export function OutcomeSummary({ outcome, viewpoints, roles, source, assessment, detailHref, size = "md", timeZone }: OutcomeSummaryProps) {
  const text = useText();
  const sentence = outcomeSentence(viewpoints);
  const values = sentence.countKey ? { count: text(sentence.countKey) } : sentence.values;

  return (
    <div data-outcome-summary="" className="flex flex-col">
      <div>
        <OutcomePill outcome={outcome} size={size} />
      </div>
      <p className="mt-3.5 mb-1 text-[14px] leading-[22px] text-text-secondary">{text(sentence.key, values)}</p>
      {sentence.named.length > 0 && (
        <ul className="m-0 mb-1 list-disc pl-[18px] text-[14px] leading-[22px] text-text-secondary">
          {sentence.named.map((viewpoint) => (
            <li key={viewpoint.key}>{viewpoint.name}</li>
          ))}
        </ul>
      )}
      {detailHref && (
        <Link to={detailHref} className="mt-2.5 self-start text-[14px]">
          {text("dossier.outcome.explain")}
        </Link>
      )}
      <p className="mt-3.5 mb-0 text-[12px] leading-[18px] text-text-muted">
        {text("dossier.outcome.version", { version: source.version })}
        {roles.length > 0 && <>{" · "}{text("dossier.outcome.roles", { roles: roles.join(", ") })}</>}
      </p>
      <div className="mt-2.5">
        <SourceNote source={source} />
      </div>
      <div className="mt-2.5">
        {assessment.state === "locked" ? (
          <Attribution verb="locked" by={assessment.by} at={assessment.at} timeZone={timeZone} />
        ) : (
          <p className="m-0 text-[12px] leading-4 text-text-muted">{text("dossier.outcome.notLocked")}</p>
        )}
      </div>
      <div className="mt-3.5 flex flex-col gap-1 text-[12px] leading-[18px] text-text-muted">
        <p className="m-0">{text("dossier.outcome.explain.limit")}</p>
        <p className="m-0">{text("dossier.outcome.explain.judgment")}</p>
      </div>
    </div>
  );
}
