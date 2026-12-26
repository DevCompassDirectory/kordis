import { Link } from "react-router";
import { useText } from "~/core/i18n/useText";
import type { DossierOutcome } from "~/core/status/enums";
import { OutcomePill } from "~/core/patterns/status/OutcomePill";
import { Disclosure } from "~/core/ui";
import type {
  Assessment,
  SourceRef,
  ViewpointDirection,
} from "~/core/patterns/types";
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
export function OutcomeSummary({
  outcome,
  viewpoints,
  roles,
  source,
  assessment,
  detailHref,
  size = "md",
  timeZone,
}: OutcomeSummaryProps) {
  const text = useText();
  const sentence = outcomeSentence(viewpoints);
  const values = sentence.countKey
    ? { count: text(sentence.countKey) }
    : sentence.values;

  // The explanation of the outcome: on the dossier itself (lg) it folds open (E8 3.3), in a short summary it
  // stands under the facts. With a link to the dossier the link already explains it.
  const explanation = (
    <div className="flex flex-col gap-1">
      <p className="m-0">{text("dossier.outcome.explain.limit")}</p>
      <p className="m-0">{text("dossier.outcome.explain.judgment")}</p>
    </div>
  );
  const folds = size === "lg" && !detailHref;

  return (
    <div data-outcome-summary="" className="flex flex-col">
      <div>
        <OutcomePill outcome={outcome} size={size} />
      </div>
      <p
        className={
          size === "lg"
            ? "mt-4 mb-0 text-[14px] leading-[22px] text-text-secondary"
            : "mt-3.5 mb-0 text-[14px] leading-[22px] text-text-secondary"
        }
      >
        {text(sentence.key, values)}
      </p>
      {sentence.named.length > 0 && (
        <ul className="m-0 mt-1 list-disc pl-[18px] text-[14px] leading-[22px] text-text-secondary">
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
      {/* The facts in one quiet block under a line: the version and the roles, the source, and who locked it. */}
      <div
        data-outcome-facts=""
        className="mt-4 flex flex-col gap-2 border-t border-border-subtle pt-3"
      >
        <p className="m-0 text-[12px] leading-[18px] text-text-muted">
          {text("dossier.outcome.version", { version: source.version })}
          {roles.length > 0 && (
            <>
              {" · "}
              {text("dossier.outcome.roles", { roles: roles.join(", ") })}
            </>
          )}
        </p>
        {/* SourceNote draws its own line on top; in this block the line above the block is enough. */}
        <div className="[&>p]:border-t-0 [&>p]:pt-0">
          <SourceNote source={source} />
        </div>
        {assessment.state === "locked" ? (
          <Attribution
            verb="locked"
            by={assessment.by}
            at={assessment.at}
            timeZone={timeZone}
          />
        ) : (
          <p className="m-0 text-[12px] leading-[18px] text-text-muted">
            {text("dossier.outcome.notLocked")}
          </p>
        )}
      </div>
      {folds ? (
        <div data-outcome-explain="" className="mt-4">
          <Disclosure summary={text("dossier.outcome.explain")}>
            <div className="text-[13px] leading-5 text-text-secondary">
              {explanation}
            </div>
          </Disclosure>
        </div>
      ) : (
        <div
          data-outcome-explain=""
          className="mt-3 text-[12px] leading-[18px] text-text-muted"
        >
          {explanation}
        </div>
      )}
    </div>
  );
}
