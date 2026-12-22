// Berichten (F4, FLOWS KE-20): for agreeing on the job between the two parties. They never enter the
// dossier. A message goes through post_booking_message, so the other side gets a notification.
import { useState } from "react";
import { formatMomentDate, formatTime } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { Button, Field, Textarea } from "~/core/ui";
import { type Job, postMessage } from "~/modules/jobs/jobs";

export function JobMessages({ job, onSent }: { job: Job; onSent: () => void }) {
  const text = useText();
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function send() {
    if (!body.trim()) return setError(text("job.messages.error"));
    setError(null);
    setBusy(true);
    try {
      const code = await postMessage(job.id, body);
      if (code !== "ok") return setError(code === "invalid_input" ? text("job.messages.error") : text("common.error.generic"));
      setBody("");
      onSent();
    } catch {
      setError(text("common.error.generic"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section data-job-block="messages" className="flex flex-col gap-3">
      <h2 className="m-0 text-[17px] leading-6 font-medium">{text("job.messages.title")}</h2>
      <p className="m-0 text-[14px] leading-[21px] text-text-secondary">{text("job.messages.note")}</p>
      {job.messages.length === 0 ? (
        <p className="m-0 text-[15px] leading-6 text-text-secondary">{text("job.messages.empty")}</p>
      ) : (
        <ul className="m-0 flex list-none flex-col gap-3 p-0">
          {job.messages.map((m) => (
            <li key={m.id} data-message={m.mine ? "mine" : "theirs"} className={`flex flex-col gap-0.5 rounded-[10px] p-3 ${m.mine ? "bg-surface-sunken" : "border border-border-subtle"}`}>
              <span className="text-[13px] leading-5 text-text-muted">
                {m.senderName} · {formatMomentDate(m.createdAt)} {formatTime(m.createdAt)}
              </span>
              <p className="m-0 text-[15px] leading-6 whitespace-pre-line">{m.body}</p>
            </li>
          ))}
        </ul>
      )}
      <Field label={text("job.messages.placeholder", { orgName: job.orgName })} error={error ?? undefined}>
        <Textarea name="job-message" value={body} onChange={setBody} rows={3} />
      </Field>
      <div>
        <Button loading={busy} onClick={() => void send()}>
          {text("job.messages.send")}
        </Button>
      </div>
    </section>
  );
}
