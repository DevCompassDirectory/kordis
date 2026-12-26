import { useState } from "react";
import { useText } from "~/core/i18n/useText";
import { Button, Field, Modal, Textarea, useToast } from "~/core/ui";
import { withdrawDossier } from "~/modules/dossiers/dossier";

/** Dossier intrekken (E8 4): a reason is required. The dossier stays readable; a new one can begin. */
export function WithdrawDialog({ dossierId, name, onClose, onDone }: { dossierId: string; name: string; onClose: () => void; onDone: () => void }) {
  const text = useText();
  const toast = useToast();
  const [reason, setReason] = useState("");
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (!reason.trim()) return setError(true);
    setBusy(true);
    const result = await withdrawDossier(dossierId, reason.trim());
    setBusy(false);
    if (!result.ok) return toast.problem(text("common.state.failed.title"));
    toast.confirm(text("dossier.withdraw.done"));
    onDone();
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={text("dossier.withdraw.title")}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            {text("common.cancel")}
          </Button>
          <Button variant="danger" loading={busy} onClick={() => void submit()}>
            {text("dossier.withdraw")}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <p className="m-0 text-[14px] leading-[22px]">{text("dossier.withdraw.body", { name })}</p>
        <Field label={text("dossier.withdraw.reason")} error={error ? text("dossier.withdraw.reason.error") : undefined}>
          <Textarea
            name="dossier-withdraw-reason"
            value={reason}
            onChange={(value) => {
              setReason(value);
              if (value.trim()) setError(false);
            }}
            rows={3}
          />
        </Field>
      </div>
    </Modal>
  );
}
