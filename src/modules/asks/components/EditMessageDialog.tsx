// Bericht en datum wijzigen (J16 5, U.9): the message and the day to give feedback by of a sent inquiry. Who has not
// answered yet gets a notification, no mail (update-ask-message).
import "~/core/i18n/ask";
import { useState } from "react";
import { errorText } from "~/core/data/functionError";
import { today } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { Button, DateInput, Field, Modal, Textarea, useToast } from "~/core/ui";
import { type ProjectAsk, updateAskMessage } from "~/modules/asks/asks";

export const MESSAGE_MAX = 2000;

export interface EditMessageDialogProps {
  ask: ProjectAsk;
  onClose: () => void;
  onDone: () => void;
}

export function EditMessageDialog({ ask, onClose, onDone }: EditMessageDialogProps) {
  const text = useText();
  const toast = useToast();
  const [message, setMessage] = useState(ask.message ?? "");
  const [feedbackBy, setFeedbackBy] = useState<string | null>(ask.feedbackBy);
  const [failure, setFailure] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const tooLong = message.length > MESSAGE_MAX;
  const badDay = !feedbackBy || feedbackBy < today();
  const save = async () => {
    if (tooLong || badDay || !feedbackBy) return;
    setBusy(true);
    setFailure(null);
    const result = await updateAskMessage(ask.id, message.trim() || null, feedbackBy);
    setBusy(false);
    if (!result.ok) {
      const e = result.error.code === "invalid_input" && result.error.field === "deadline"
        ? { key: "ask.send.error.feedbackBy" as const, values: undefined }
        : errorText(result.error);
      setFailure(text(e.key, e.values));
      return;
    }
    toast.confirm(text("ask.message.done"));
    onDone();
  };
  return (
    <Modal
      open
      onClose={onClose}
      title={text("ask.message.title")}
      footer={
        <div className="flex w-full flex-wrap items-center justify-between gap-3">
          {failure ? <span role="alert" className="text-[13px] leading-5 text-alert-fg">{failure}</span> : <span />}
          <Button variant="primary" disabled={busy || tooLong || badDay} onClick={() => void save()}>{text("ask.message.save")}</Button>
        </div>
      }
    >
      <div className="flex flex-col gap-4">
        <p className="m-0 text-[14px] leading-[22px] text-text-secondary">{text("ask.message.lead")}</p>
        <Field
          label={text("ask.send.message")}
          hint={text("ask.send.message.hint")}
          optional
          error={tooLong ? text("ask.send.error.message") : undefined}
        >
          <Textarea name="ask-message" value={message} onChange={setMessage} rows={4} />
        </Field>
        <Field
          label={text("ask.send.feedbackBy")}
          hint={text("ask.send.feedbackBy.hint")}
          error={badDay ? text("ask.send.error.feedbackBy") : undefined}
        >
          <DateInput name="ask-feedback-by" value={feedbackBy} min={today()} onChange={setFeedbackBy} />
        </Field>
      </div>
    </Modal>
  );
}
