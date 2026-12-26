// De relatie beeindigen (J10 4): by either side once the relation is active. Running requests stay, no new request
// can be made, and what there was stays readable.
import "~/core/i18n/crew";
import { useText } from "~/core/i18n/useText";
import { ConfirmDialog, useToast } from "~/core/ui";
import { type CrewSide, crewFailure, endSupplier } from "~/modules/crew/crewAgreements";

export function EndRelationDialog({
  connectionId,
  name,
  side,
  open,
  onClose,
  onEnded,
}: {
  connectionId: string;
  name: string;
  side: CrewSide;
  open: boolean;
  onClose: () => void;
  onEnded: () => void;
}) {
  const text = useText();
  const toast = useToast();
  return (
    <ConfirmDialog
      open={open}
      onClose={onClose}
      title={text("crewAgreements.relation.end.title", { name })}
      body={text(side === "supplier" ? "crewAgreements.relation.end.body.supplier" : "crewAgreements.relation.end.body", { name })}
      confirmVerb={text("crewAgreements.relation.end.confirm")}
      variant="danger"
      onConfirm={async () => {
        const result = await endSupplier(connectionId);
        onClose();
        if (!result.ok) return toast.problem(text(crewFailure(result.error)));
        toast.confirm(text("crewAgreements.relation.end.done", { name }));
        onEnded();
      }}
    />
  );
}
