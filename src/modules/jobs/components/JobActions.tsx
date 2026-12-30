// De handelingen (D2 3.7 and 4, F4 4): Accepteren, Andere afspraken voorstellen and Afwijzen. The page
// decides who may act; this block only acts. A proposal of his own lies with the company: then the job
// waits and only Afwijzen stays. A counter of the company stands above the buttons with its note.
import { useState } from "react";
import { useText } from "~/core/i18n/useText";
import { checkTerms, emptyTerms, TermsForm } from "~/core/patterns";
import type { TermsValues } from "~/core/patterns/types";
import { Button, ChoiceGroup, Field, InlineNotice, Modal, Textarea } from "~/core/ui";
import { type Answer, acceptJob, answerShifts, declineJob, type Job, proposeJobTerms } from "~/modules/jobs/jobs";
import { jobBlockTitle } from "~/modules/jobs/components/block";

const OWN = "own";

export function JobActions({
  job,
  answer,
  onAccepted,
  onDeclined,
  onProposed,
  declineOnly = false,
  unchecked = [],
}: {
  job: Job;
  /** The shifts he unticked in Je shifts: declined just before accepting (P.10). */
  unchecked?: string[];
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

  const asked = job.shifts.filter((s) => s.state === "invited").length;
  const checked = asked - unchecked.length;

  async function accept() {
    setFailed(false);
    setBusy("accept");
    if (unchecked.length > 0) {
      const declined = await answerShifts(job.id, [], unchecked);
      if (!declined.ok) {
        setBusy(null);
        return setFailed(true);
      }
    }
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
          <h2 className={jobBlockTitle}>{text("job.propose.title", { orgName: job.orgName })}</h2>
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
            {asked > 0 && checked === 0 ? (
              <InlineNotice title={text("job.accept.none")} />
            ) : (
              <Button variant="primary" loading={busy === "accept"} disabled={busy !== null} onClick={() => void accept()}>
                {asked > 0 && checked < asked ? text("job.accept.part", { count: checked, total: asked }) : text("job.accept")}
              </Button>
            )}
            <p className="m-0 text-[14px] leading-[21px] text-text-secondary">{text(asked > 0 ? "job.accept.note.shifts" : "job.accept.note")}</p>
            {asked > 0 && checked < asked && checked > 0 && (
              <p className="m-0 text-[14px] leading-[21px] text-text-secondary">{text("job.accept.part.note", { orgName: job.orgName })}</p>
            )}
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
