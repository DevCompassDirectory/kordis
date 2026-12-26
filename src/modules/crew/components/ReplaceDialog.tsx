// Een crewlid vervangen (J12 7): after Vervangen opens Wie and someone else is chosen, this window says what happens.
// The one in service comes off these slots with a notification; the company sees the new name, with a notification.
// A zzp'er on the slot (his job loses the shift) comes with P.13b.
import "~/core/i18n/crewSupply";
import { useText } from "~/core/i18n/useText";
import { ConfirmDialog } from "~/core/ui";

export interface ReplaceDialogProps {
  open: boolean;
  /** Who stands on the slots now. */
  name: string;
  orgName: string;
  onConfirm: () => Promise<void>;
  onClose: () => void;
}

export function ReplaceDialog({ open, name, orgName, onConfirm, onClose }: ReplaceDialogProps) {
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
          <p className="m-0">{text("crewRequests.replace.employee", { name })}</p>
          <p className="m-0">{text("crewRequests.replace.company", { orgName })}</p>
        </div>
      }
    />
  );
}
