// Verwijderen uit de uitvraag (J16 5, U.9): a zzp'er (remove-ask-recipient), or a supplier, whose whole request goes
// (withdraw-crew-request). First a confirmation: it cannot be undone, only asked again.
import "~/core/i18n/ask";
import { useText } from "~/core/i18n/useText";
import { ConfirmDialog, useToast } from "~/core/ui";
import { type AskRecipient, type AskSupplier, removeAskRecipient, withdrawAskRequest } from "~/modules/asks/asks";

export interface RemoveRecipientDialogProps {
  who: { recipient: AskRecipient } | { supplier: AskSupplier };
  onClose: () => void;
  onDone: () => void;
}

export function RemoveRecipientDialog({ who, onClose, onDone }: RemoveRecipientDialogProps) {
  const text = useText();
  const toast = useToast();
  if ("recipient" in who) {
    const name = who.recipient.name;
    return (
      <ConfirmDialog
        open
        onClose={onClose}
        title={text("ask.remove.title", { name })}
        body={<p className="m-0">{text("ask.remove.body", { name })}</p>}
        confirmVerb={text("ask.remove.confirm")}
        variant="danger"
        onConfirm={async () => {
          const result = await removeAskRecipient(who.recipient.recipientId);
          if (!result.ok) throw new Error(result.error.reason ?? result.error.code);
          toast.confirm(text(result.data.jobs > 0 ? "ask.remove.doneJobs" : "ask.remove.done", { name }));
          onDone();
        }}
      />
    );
  }
  const supplier = who.supplier.name;
  return (
    <ConfirmDialog
      open
      onClose={onClose}
      title={text("ask.removeSupplier.title", { supplier })}
      body={<p className="m-0">{text("ask.removeSupplier.body", { supplier })}</p>}
      confirmVerb={text("ask.removeSupplier.confirm")}
      variant="danger"
      onConfirm={async () => {
        if (!who.supplier.requestId) throw new Error("no request");
        const result = await withdrawAskRequest(who.supplier.requestId);
        if (!result.ok) throw new Error(result.error.reason ?? result.error.code);
        toast.confirm(text("ask.removeSupplier.done", { supplier }));
        onDone();
      }}
    />
  );
}
