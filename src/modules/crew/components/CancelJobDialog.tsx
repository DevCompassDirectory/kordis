// De klus annuleren (J12 4, ARCHITECTUUR 3.109): a zzp'er stands on his last shift of the request, so taking it off is
// cancelling his job. The supplier is his opdrachtgever: Kordis never cancels it by itself. A reason is required,
// because the zzp'er reads it, as in Inhuur (E4.1 4). Through cancel-booking, per job; then what was asked goes on.
import { useState } from "react";
import "~/core/i18n/crewSupply";
import "~/core/i18n/projects";
import { useText } from "~/core/i18n/useText";
import { Button, Field, Modal, Textarea, useToast } from "~/core/ui";
import { cancelBooking } from "~/modules/projects";

export interface CancelJobs {
  bookingIds: string[];
  /** The zzp'er whose job it is. */
  name: string;
  /** Vervangen says that replacing him is cancelling his job (crewRequests.replace.workerLast). */
  replacing?: boolean;
  /** What to do once the jobs are cancelled: the action that asked for it, again. */
  then?: () => void;
}

export function CancelJobDialog({ jobs, onClose, onDone }: { jobs: CancelJobs | null; onClose: () => void; onDone: () => void }) {
  const text = useText();
  const toast = useToast();
  const [reason, setReason] = useState("");
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  if (!jobs) return null;
  const name = jobs.name;
  const close = () => {
    setReason("");
    setError(false);
    onClose();
  };

  async function submit() {
    if (!jobs) return;
    if (!reason.trim()) return setError(true);
    setBusy(true);
    for (const id of jobs.bookingIds) {
      const result = await cancelBooking(id, reason);
      if (!result.ok) {
        setBusy(false);
        return toast.problem(text("common.state.failed.title"));
      }
    }
    setBusy(false);
    toast.confirm(text("people.cancel.done", { name }));
    setReason("");
    onDone();
    jobs.then?.();
  }

  return (
    <Modal
      open
      onClose={close}
      title={text("people.cancel.title", { name })}
      footer={
        <>
          <Button variant="ghost" onClick={close}>
            {text("common.cancel")}
          </Button>
          <Button variant="danger" loading={busy} onClick={() => void submit()}>
            {text("crewRequests.cancelled.cancelJob")}
          </Button>
        </>
      }
    >
      <div data-cancel-job={jobs.bookingIds.join(",")} className="flex flex-col gap-4">
        {jobs.replacing && <p className="m-0 text-[15px] leading-6">{text("crewRequests.replace.workerLast", { name })}</p>}
        <p className="m-0 text-[15px] leading-6">{text("people.cancel.body", { name })}</p>
        <Field label={text("people.cancel.reason")} error={error ? text("people.cancel.reason.error", { name }) : undefined}>
          <Textarea
            name="crew-cancel-reason"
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
