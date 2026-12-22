// De handelingen (D2 3.7 and 4, F4 4): Accepteren, Andere afspraken voorstellen and Afwijzen. The page
// decides who may act; this block only acts. A proposal of his own lies with the company: then the job
// waits and only Afwijzen stays. A counter of the company stands above the buttons with its note.
import { useState } from "react";
import { useText } from "~/core/i18n/useText";
import { checkTerms, emptyTerms, TermsForm } from "~/core/patterns";
import type { TermsValues } from "~/core/patterns/types";
import { Button, ChoiceGroup, Field, InlineNotice, Modal, Textarea } from "~/core/ui";
import { type Answer, acceptJob, declineJob, type Job, proposeJobTerms } from "~/modules/jobs/jobs";

const OWN = "own";

export function JobActions({ job, answer, onAccepted, onDeclined, onProposed, declineOnly = false }: {
  job: Job;
  answer: Answer;
  onAccepted?: (bookingId: string) => void;
  onDeclined: () => void;
  onProposed?: () => void;
  /** Without an account on D2: only Afwijzen, which needs no account (D2 8). */
  declineOnly?: boolean;
}) {
  const text = useText();
  const [busy, setBusy] = useState<"accept" | "decline" | "propose" | null>(null);
  const [failed, setFailed] = useState(false);
  const [declining, setDeclining] = useState(false);
  const [reason, setReason] = useState("");
  const [proposing, setProposing] = useState(false);
  const [choice, setChoice] = useState<string>(OWN);
  const [terms, setTerms] = useState<TermsValues>(emptyTerms());
  const [note, setNote] = useState("");
  const [tried, setTried] = useState(false);
  const bookingId = "bookingId" in answer ? answer.bookingId : job.id;
  const termsErrors = tried && choice === OWN ? checkTerms(terms, "counter_proposal") : {};

  async function accept() {
    setFailed(false);
    setBusy("accept");
    const result = await acceptJob(answer);
    setBusy(null);
    if (!result.ok) return setFailed(true);
    onAccepted?.(result.data.bookingId);
  }

  async function decline() {
    setBusy("decline");
    const result = await declineJob(answer, reason);
    setBusy(null);
    setDeclining(false);
    if (!result.ok) return setFailed(true);
    onDeclined();
  }

  async function propose() {
    setTried(true);
    if (choice === OWN && Object.keys(checkTerms(terms, "counter_proposal")).length > 0) return;
    setFailed(false);
    setBusy("propose");
    const result = await proposeJobTerms({ bookingId, ...(choice === OWN ? { terms } : { agreementId: choice }), note });
    setBusy(null);
    if (!result.ok) return setFailed(true);
    setProposing(false);
    onProposed?.();
  }

  const declineButton = (
    <Button variant="ghost" disabled={busy !== null} onClick={() => setDeclining(true)}>
      {text("job.decline")}
    </Button>
  );

  return (
    <section data-job-block="actions" className="flex flex-col gap-4">
      {failed && (
        <div role="alert">
          <InlineNotice variant="alert" title={text("common.error.generic")} />
        </div>
      )}
      {declineOnly ? (
        <div>{declineButton}</div>
      ) : job.proposal ? (
        <>
          <InlineNotice title={text("job.propose.sent", { orgName: job.orgName })} body={job.proposal.note ?? undefined} />
          <div>{declineButton}</div>
        </>
      ) : proposing ? (
        <div data-job-propose className="flex flex-col gap-4 rounded-[10px] border border-border-subtle p-4">
          <h2 className="m-0 text-[17px] leading-6 font-medium">{text("job.propose.title", { orgName: job.orgName })}</h2>
          {job.agreements.length > 0 && (
            <ChoiceGroup
              name="job-propose-choice"
              value={choice}
              onChange={setChoice}
              options={[
                { value: OWN, label: text("job.propose.own") },
                ...job.agreements.map((a) => ({ value: a.id, label: a.name, description: text("job.propose.choose", { orgName: job.orgName }) })),
              ]}
            />
          )}
          {choice === OWN && <TermsForm value={terms} onChange={setTerms} context="counter_proposal" presumption={job.presumption} errors={termsErrors} />}
          <Field label={text("job.propose.note")} hint={text("job.propose.note.hint")}>
            <Textarea name="job-propose-note" value={note} onChange={setNote} rows={3} />
          </Field>
          <div className="flex flex-wrap gap-3">
            <Button variant="primary" loading={busy === "propose"} disabled={busy !== null} onClick={() => void propose()}>
              {text("job.propose.submit")}
            </Button>
            <Button variant="ghost" disabled={busy !== null} onClick={() => setProposing(false)}>
              {text("common.cancel")}
            </Button>
          </div>
        </div>
      ) : (
        <>
          {job.counter && <InlineNotice title={text("job.propose.back", { orgName: job.orgName })} body={job.counter.note ?? undefined} />}
          <div data-link-action className="flex flex-col items-start gap-3">
            <Button variant="primary" loading={busy === "accept"} disabled={busy !== null} onClick={() => void accept()}>
              {text("job.accept")}
            </Button>
            <p className="m-0 text-[14px] leading-[21px] text-text-secondary">{text("job.accept.note")}</p>
            <div className="flex flex-wrap gap-3">
              <Button disabled={busy !== null} onClick={() => setProposing(true)}>
                {text("job.propose")}
              </Button>
              {declineButton}
            </div>
          </div>
        </>
      )}
      <Modal
        open={declining}
        onClose={() => setDeclining(false)}
        title={text("job.decline.title")}
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeclining(false)}>
              {text("common.cancel")}
            </Button>
            <Button variant="danger" loading={busy === "decline"} onClick={() => void decline()}>
              {text("job.decline")}
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <p className="m-0 text-[15px] leading-6">{text("job.decline.body", { orgName: job.orgName })}</p>
          <Field label={text("job.decline.reason")} hint={text("job.decline.reason.hint")}>
            <Textarea name="job-decline-reason" value={reason} onChange={setReason} rows={3} />
          </Field>
        </div>
      </Modal>
    </section>
  );
}
