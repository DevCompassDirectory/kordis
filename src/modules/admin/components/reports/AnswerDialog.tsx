// Antwoorden on a report (T2 3, BH-2 4): our answer, mailed to who reported it through answer-report. The
// report goes to Beantwoord and the answer stays with it.
import { useState } from "react";
import { answerReport, type ContentReport } from "~/core/auth/admin";
import { useText } from "~/core/i18n/useText";
import { Button, Field, Modal, Textarea, useToast } from "~/core/ui";

export function AnswerDialog({ report, subject, onClose, onDone }: { report: ContentReport; subject: string; onClose: () => void; onDone: () => void }) {
  const text = useText();
  const toast = useToast();
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);

  async function send() {
    const said = answer.trim();
    if (!said || said.length > 4000) return setError(true);
    setBusy(true);
    const result = await answerReport(report.id, said);
    setBusy(false);
    if (!result.ok) {
      if (result.error.code === "invalid_input") return setError(true);
      if (result.error.code === "conflict") {
        onDone();
        return onClose();
      }
      return toast.problem(text("common.state.failed.title"));
    }
    toast.confirm(result.data.mailed ? text("admin.reports.answer.done") : text("admin.reports.answer.notMailed"));
    onDone();
    onClose();
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={text("admin.reports.answer.title", { subject })}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            {text("common.cancel")}
          </Button>
          <Button loading={busy} onClick={() => void send()}>
            {text("admin.reports.answer.send")}
          </Button>
        </>
      }
    >
      <Field
        label={text("admin.reports.answer.field")}
        hint={text("admin.reports.answer.hint", { email: report.email })}
        error={error ? text("admin.reports.answer.error") : undefined}
      >
        <Textarea
          name="report-answer"
          value={answer}
          rows={6}
          onChange={(value) => {
            setAnswer(value);
            setError(false);
          }}
        />
      </Field>
    </Modal>
  );
}
