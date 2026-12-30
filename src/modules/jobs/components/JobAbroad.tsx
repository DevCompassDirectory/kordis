// Werken in {country} (D2 5, F4, DOSSIER 9, ARCHITECTUUR 3.74): what the country asks, who arranges it,
// and per item the term. On D2 read only. On F4 he answers the questions and, after accepting, adds the
// proof of what he arranges himself; what the company arranges he only sees.
import { useState } from "react";
import { type CountryItem, type JobAbroad as Abroad, answerCountryQuestion, submitCountryItem } from "~/core/data/abroad";
import "~/core/i18n/abroad";
import { formatMomentDate } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { CountryRules, DeadlineRow, SubmitItemDialog, countryLabel } from "~/core/patterns";
import { Button, ChoiceGroup, Field, useToast } from "~/core/ui";
import { jobBlock, jobBlockTitle } from "~/modules/jobs/components/block";

export interface JobAbroadProps {
  abroad: Abroad;
  orgName: string;
  /** F4: the job, to answer and to submit. Without it the block is read only (D2). */
  bookingId?: string;
  accepted?: boolean;
  onChanged?: () => void;
}

export function JobAbroad({ abroad, orgName, bookingId, accepted = false, onChanged }: JobAbroadProps) {
  const text = useText();
  const toast = useToast();
  const [submitting, setSubmitting] = useState<CountryItem | null>(null);
  const country = countryLabel(text, abroad.code);
  const interactive = Boolean(bookingId);

  async function answer(key: string, value: boolean) {
    if (!bookingId) return;
    const result = await answerCountryQuestion(bookingId, key, value);
    if (!result.ok) return toast.problem(text("common.state.failed.title"));
    toast.confirm(text("abroad.question.answered"));
    onChanged?.();
  }

  const action = (item: CountryItem) => {
    if (item.state === "submitted") {
      return (
        <span className="text-[13px] text-text-secondary">
          {text("job.abroad.submitted", { date: item.submittedAt ? formatMomentDate(item.submittedAt) : "" })}
        </span>
      );
    }
    if (!interactive || item.responsible !== "worker") return null;
    if (!accepted) return null;
    return (
      <Button variant="secondary" size="sm" onClick={() => setSubmitting(item)}>
        {text("job.abroad.upload")}
      </Button>
    );
  };

  return (
    <section data-job-block="abroad" className={jobBlock}>
      <h2 className={jobBlockTitle}>{text("job.abroad.title", { country })}</h2>
      {interactive && !accepted && abroad.items.some((i) => i.responsible === "worker") && (
        <p className="m-0 text-[14px] text-text-secondary">{text("job.abroad.afterAccept")}</p>
      )}
      {abroad.items.length > 0 && (
        <div>
          {abroad.items.map((item) => (
            <DeadlineRow key={item.itemId} kind="foreign_item" title={item.name} state={item.state} date={item.dueOn} action={action(item)} />
          ))}
        </div>
      )}
      {abroad.questions.length > 0 && (
        <div className="flex flex-col gap-3">
          <h3 className="m-0 text-[15px] font-medium">{text("abroad.questions.title")}</h3>
          <p className="m-0 text-[13px] text-text-secondary">{text("abroad.questions.lead")}</p>
          {abroad.questions.map((q) =>
            interactive ? (
              <Field key={q.key} label={q.question} hint={q.help}>
                <ChoiceGroup<boolean>
                  name={`job-abroad-${q.key}`}
                  value={abroad.answers[q.key] ?? null}
                  onChange={(value) => void answer(q.key, value)}
                  options={[
                    { value: true, label: text("common.yes") },
                    { value: false, label: text("common.no") },
                  ]}
                />
              </Field>
            ) : (
              <p key={q.key} className="m-0 text-[14px]">
                {q.question}
                {q.key in abroad.answers && <> {abroad.answers[q.key] ? text("common.yes") : text("common.no")}</>}
              </p>
            ),
          )}
        </div>
      )}
      <CountryRules overview={abroad} side="worker" orgName={orgName} />
      {submitting && bookingId && (
        <SubmitItemDialog
          item={submitting}
          submit={(file, reference) => submitCountryItem({ itemId: submitting.itemId, bookingId }, file, reference)}
          requireFile
          onClose={() => setSubmitting(null)}
          onDone={() => {
            toast.confirm(text("job.abroad.done"));
            onChanged?.();
          }}
        />
      )}
    </section>
  );
}
