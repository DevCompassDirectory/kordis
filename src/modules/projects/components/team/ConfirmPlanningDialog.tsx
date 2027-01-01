// Planning bevestigen (O.50, ARCHITECTUUR 3.197, proef dlg-confirm): every place still voorlopig becomes vast, and
// only those people hear it; whoever was vast already gets no second message. Whoever said yes and stands nowhere
// hears that he is not needed. It can always, also on an Optie. The dossier stands apart from it.
import "~/core/i18n/projects";
import { formatList } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { ConfirmDialog, useToast } from "~/core/ui";
import { canFirm } from "~/modules/projects/board";
import { planningTotals, type Planning } from "~/modules/projects/planning";
import type { Project } from "~/modules/projects/projects";
import { confirmPlanning, teamPeople } from "~/modules/projects/team";

export interface ConfirmPlanningDialogProps {
  project: Project;
  plan: Planning;
  /** Who said yes and stands nowhere: they hear that they are not needed. Unknown outside Inplannen. */
  notNeeded?: string[];
  open: boolean;
  onClose: () => void;
  onDone: () => void;
}

export function ConfirmPlanningDialog({ project, plan, notNeeded, open, onClose, onDone }: ConfirmPlanningDialogProps) {
  const text = useText();
  const toast = useToast();
  const firm = plan.shifts.flatMap((s) => teamPeople(s)).filter(canFirm).length;
  const openCount = planningTotals(plan).count.open;
  const free = notNeeded ?? [];
  return (
    <ConfirmDialog
      open={open}
      onClose={onClose}
      title={text(plan.confirmedAt ? "team.confirm.again" : "team.confirm.title")}
      // Outside Inplannen who is not needed is unknown: then it can, and the database tells them.
      disabled={firm === 0 && notNeeded !== undefined && notNeeded.length === 0}
      body={
        <div className="flex flex-col gap-2">
          <p className="m-0">{text("team.confirm.body")}</p>
          <p className="m-0 font-strong" data-confirm-firm={firm}>
            {firm > 0 ? text("team.confirm.firm", { count: firm }) : text("team.confirm.nothing")}
          </p>
          {free.length > 0 && (
            <p className="m-0" data-confirm-notneeded={free.length}>
              {text("team.confirm.notNeeded", { count: free.length, names: formatList(free) })}
            </p>
          )}
          {openCount > 0 && <p className="m-0">{text("team.confirm.open", { count: openCount })}</p>}
          <p className="m-0 text-text-secondary">{text("team.confirm.dossier")}</p>
        </div>
      }
      confirmVerb={text("team.confirm.confirm")}
      onConfirm={async () => {
        const result = await confirmPlanning(project.id);
        if (!result.ok) throw new Error(result.error.code);
        toast.confirm(text("team.confirm.done"));
        if (result.data.noTerms > 0) toast.problem(text("team.confirm.noTerms", { count: result.data.noTerms }));
        onDone();
      }}
    />
  );
}
