// The window of Klopt dit niet meer? (T2 4, DOSSIER 11.3, ARCHITECTUUR 3.75). The app offers reporting to the
// patterns through ReportContext; the window says what it is about, asks what no longer holds, and sends it.
import { type ReactNode, useCallback, useState } from "react";
import { useLocation } from "react-router";
import { reportContent, reportPage } from "~/core/data/reports";
import { useText } from "~/core/i18n/useText";
import { ReportContext, type ReportSubject } from "~/core/patterns";
import { Button, Field, Modal, Textarea, useToast } from "~/core/ui";

export function ReportDialog({ subject, onClose }: { subject: ReportSubject; onClose: () => void }) {
  const text = useText();
  const toast = useToast();
  const location = useLocation();
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const about = subject.kind === "country_rule" ? subject.name : subject.note;

  async function send() {
    const said = message.trim();
    if (!said || said.length > 4000) return setError(text("app.report.message.error"));
    setBusy(true);
    const result = await reportContent(subject, reportPage(location.pathname), said);
    setBusy(false);
    if (!result.ok) {
      if (result.error.code === "invalid_input") return setError(text("app.report.message.error"));
      if (result.error.code === "rate_limited") return setError(text("app.report.limited"));
      return toast.problem(text("common.state.failed.title"));
    }
    toast.confirm(text("app.report.sent"));
    onClose();
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={text("app.report.title")}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            {text("common.cancel")}
          </Button>
          <Button loading={busy} onClick={() => void send()}>
            {text("app.report.send")}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <p className="m-0 text-[14px] text-text-secondary">{text("app.report.about", { subject: about, version: subject.version })}</p>
        <Field label={text("app.report.message")} hint={text("app.report.message.hint")} error={error ?? undefined}>
          <Textarea
            name="report-message"
            value={message}
            rows={5}
            onChange={(value) => {
              setMessage(value);
              setError(null);
            }}
          />
        </Field>
        <p className="m-0 text-[13px] text-text-muted">{text("app.report.note")}</p>
      </div>
    </Modal>
  );
}

/** Offers Klopt dit niet meer? to every pattern below it, and shows the window. */
export function ReportProvider({ children }: { children: ReactNode }) {
  const [subject, setSubject] = useState<ReportSubject | null>(null);
  const offer = useCallback((next: ReportSubject) => setSubject(next), []);
  return (
    <ReportContext.Provider value={offer}>
      {children}
      {subject && <ReportDialog subject={subject} onClose={() => setSubject(null)} />}
    </ReportContext.Provider>
  );
}
