import { useState } from "react";
import { useText } from "~/core/i18n/useText";
import { Button, Modal, useToast } from "~/core/ui";
import { lockDossier } from "~/modules/dossiers/dossier";

/** What the function says when locking cannot happen yet, as one sentence to read. */
const refusal: Record<string, string> = {
  note_required: "dossier.lock.error.note",
  decision_required: "dossier.lock.error.decision",
  template: "dossier.lock.error.template",
  pending: "dossier.lock.pending",
};

/**
 * Vastleggen en bevestiging versturen (E8 4, DOSSIER 10.5): the name of who locks is in the sentence. After
 * locking nothing changes. The same call goes on when the confirmation was not ready the first time.
 */
export function LockDialog({ dossierId, actor, name, onClose, onDone }: { dossierId: string; actor: string; name: string; onClose: () => void; onDone: () => void }) {
  const text = useText();
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    const result = await lockDossier(dossierId);
    setBusy(false);
    if (!result.ok) {
      const key = result.error.reason ? refusal[result.error.reason] : undefined;
      toast.problem(key ? text(key as never) : text("common.state.failed.title"));
      if (result.error.reason === "pending" || result.error.code === "locked") onDone();
      return;
    }
    if (result.data.mailed) toast.confirm(text("dossier.lock.done", { name }));
    else toast.problem(text("dossier.lock.unmailed.dossiers", { name }));
    onDone();
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={text("dossier.lock.title")}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            {text("common.cancel")}
          </Button>
          <Button loading={busy} onClick={() => void submit()}>
            {text("dossier.lock")}
          </Button>
        </>
      }
    >
      <p className="m-0 text-[14px] leading-[22px]">{text("dossier.lock.body", { actor, name })}</p>
    </Modal>
  );
}
