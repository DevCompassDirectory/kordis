// Terugsturen (J2 4, U.7): a name of a supplier stands on the place at once, without akkoord. The planner can send it
// back; the supplier gets a melding and chooses someone else, and until then the place is Aangevraagd.
import { useText } from "~/core/i18n/useText";
import "~/core/i18n/ask";
import { ConfirmDialog, useToast } from "~/core/ui";
import { returnCrewName } from "~/modules/asks/approve";

export interface ReturnCrewDialogProps {
  /** The crew place to send back; null closes. */
  target: { slotId: string; name: string; supplier: string; shift: string } | null;
  onClose: () => void;
  onDone: () => void;
}

export function ReturnCrewDialog({ target, onClose, onDone }: ReturnCrewDialogProps) {
  const text = useText();
  const toast = useToast();
  return (
    <ConfirmDialog
      open={target !== null}
      onClose={onClose}
      title={text("ask.approve.return.title", { name: target?.name ?? "", supplier: target?.supplier ?? "" })}
      body={text("ask.approve.return.body", { supplier: target?.supplier ?? "", shift: target?.shift ?? "" })}
      confirmVerb={text("ask.approve.return.confirm")}
      onConfirm={async () => {
        if (!target) return;
        const res = await returnCrewName(target.slotId);
        if (!res.ok) throw new Error(res.error.code);
        toast.confirm(text("ask.approve.return.done", { supplier: target.supplier }));
        onDone();
      }}
    />
  );
}
