// Annuleren (E4.1 4): a reason is required, because the zzp'er reads it. Open requests to sign lapse and a
// locked dossier is withdrawn (cancel-booking). Opnieuw uitnodigen then opens Persoon inhuren over Inplannen with the same facts.
import { useState } from "react";
import { useText } from "~/core/i18n/useText";
import { Button, Checkbox, Field, Modal, Textarea, useToast } from "~/core/ui";
import { cancelBooking, type PeoplePerson } from "~/modules/projects/people";

export function CancelDialog({
  person,
  onClose,
  onDone,
  onAgain,
}: {
  person: PeoplePerson;
  onClose: () => void;
  onDone: () => void;
  /** Opnieuw uitnodigen: the same facts as a new invitation. */
  onAgain: (bookingId: string) => void;
}) {
  const text = useText();
  const toast = useToast();
  const [reason, setReason] = useState("");
  const [again, setAgain] = useState(false);
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const name = person.personName;

  async function submit() {
    if (!reason.trim()) return setError(true);
    setBusy(true);
    const result = await cancelBooking(person.id, reason);
    setBusy(false);
    if (!result.ok) return toast.problem(text("common.state.failed.title"));
    toast.confirm(text("people.cancel.done", { name }));
    onDone();
    if (again) onAgain(person.id);
    else onClose();
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={text("people.cancel.title", { name })}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            {text("common.cancel")}
          </Button>
          <Button variant="danger" loading={busy} onClick={() => void submit()}>
            {text("people.cancel.submit")}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <p className="m-0 text-[14px] leading-[22px]">
          {text("people.cancel.body", { name })}
        </p>
        <Field
          label={text("people.cancel.reason")}
          error={
            error ? text("people.cancel.reason.error", { name }) : undefined
          }
        >
          <Textarea
            name="people-cancel-reason"
            value={reason}
            onChange={(value) => {
              setReason(value);
              if (value.trim()) setError(false);
            }}
            rows={3}
          />
        </Field>
        <Checkbox
          name="people-cancel-again"
          checked={again}
          onChange={setAgain}
        >
          {text("people.cancel.again")}
        </Checkbox>
      </div>
    </Modal>
  );
}
