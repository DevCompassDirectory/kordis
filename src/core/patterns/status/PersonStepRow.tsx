import { formatDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import type { PersonStep } from "~/core/status/enums";
import { type PersonStepInput, personStepText } from "~/core/status/personStep";
import { Button, ListRow } from "~/core/ui";
import { PartyLine } from "~/core/patterns/parties/PartyLine";
import type { PartyRef } from "~/core/patterns/types";

export interface PersonStepRowProps {
  person: PartyRef;
  step: PersonStep;
  /** Who it waits for: the first name in "Wacht op Mark", or the company for the worker. */
  waitingOn?: string;
  /** A day, for "Uitgenodigd, sinds". */
  since?: string;
  roles?: string[];
  days?: { from: string; to: string };
  missingRequired?: number;
  /** Where the one action goes. Its word comes from the step. PageAction replaces this at 0.1. */
  actionHref?: string;
  viewer?: PersonStepInput["viewer"];
}

/**
 * One row per person: where it stands, in words, with the one action that is next (COMPONENTS 3.5).
 * There is never an outcome in this row: it has no prop for one.
 */
export function PersonStepRow({
  person,
  step,
  waitingOn,
  since,
  roles = [],
  days,
  missingRequired = 0,
  actionHref,
  viewer = "manager",
}: PersonStepRowProps) {
  const text = useText();
  const words = personStepText(step, viewer);
  const values = { name: waitingOn ?? person.name, orgName: waitingOn ?? person.orgName ?? "", date: since ? formatDay(since) : "" };

  const secondary = [
    roles.length > 0 ? roles.join(", ") : null,
    days ? text("common.period", { from: formatDay(days.from), to: formatDay(days.to) }) : null,
    <span key="step" data-step={step}>
      {text(words.label, values)}
      {missingRequired > 0 && (
        <span data-missing="" className="ml-2 text-text-secondary">
          {text("status.step.missing", { count: missingRequired })}
        </span>
      )}
    </span>,
  ].filter((value) => value !== null);

  return (
    <ListRow
      primary={<PartyLine party={person} size="sm" />}
      secondary={secondary}
      trailing={
        words.action && actionHref ? (
          <Button variant="secondary" size="sm" href={actionHref}>
            {text(words.action)}
          </Button>
        ) : undefined
      }
    />
  );
}
