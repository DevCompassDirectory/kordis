// Een crewlid vervangen (J12 7): after Vervangen opens Wie and someone else is chosen, this window says what happens.
// The one in service comes off these slots with a notification; the company sees the new name, with a notification.
// A zzp'er on the slot (P.13b): his job loses the shift; on his last shift replacing him is cancelling his job, which
// the function answers with last_shift and J12 asks with CancelJobDialog.
import "~/core/i18n/crewSupply";
import { useText } from "~/core/i18n/useText";
import { ConfirmDialog } from "~/core/ui";

export interface ReplaceDialogProps {
  open: boolean;
  /** Who stands on the slots now. */
  name: string;
  orgName: string;
  /** A zzp'er stands on the slots, and whether they are the last of his job. */
  worker?: { last: boolean } | null;
  onConfirm: () => Promise<void>;
  onClose: () => void;
}

export function ReplaceDialog({ open, name, orgName, worker = null, onConfirm, onClose }: ReplaceDialogProps) {
  const text = useText();
  return (
    <ConfirmDialog
      open={open}
      onClose={onClose}
      title={text("crewRequests.replace.title", { name })}
      confirmVerb={text("crewRequests.replace.confirm")}
      onConfirm={onConfirm}
      body={
        <div className="flex flex-col gap-2">
          <p className="m-0">
            {text(worker ? (worker.last ? "crewRequests.replace.workerLast" : "crewRequests.replace.worker") : "crewRequests.replace.employee", { name })}
          </p>
          <p className="m-0">{text("crewRequests.replace.company", { orgName })}</p>
        </div>
      }
    />
  );
}
