import { useState } from "react";
import { formatDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { wholeDates } from "~/core/i18n/wholeDates";
import type { Completion, CompletionQuestion } from "~/modules/dossiers/completion";

export interface PersonQuestionRowProps {
  completion: Completion;
  question: CompletionQuestion;
  onSave: (value: string, note: string | null) => Promise<"ok" | "note_required" | "failed">;
}

/** What his intake says at question 12 or 13, in one line (DOSSIER 5): his own answers, they choose nothing. */
function intakeLine(text: ReturnType<typeof useText>, question: CompletionQuestion, completion: Completion): string | null {
  const { intake, facts, personName } = completion;
  const parts: string[] = [];
  if (intake) {
    const values =
      question.fact === "intake"
        ? [
            intake.clients.length > 0 && text("intake.summary.clients", { value: intake.clients.join(", ") }),
            intake.share.length > 0 && text("intake.summary.share", { value: intake.share.join(", ") }),
          ]
        : [
            intake.acquisition.length > 0 && text("intake.summary.acquisition", { value: intake.acquisition.join(", ") }),
            intake.declines.length > 0 && text("intake.summary.declines", { value: intake.declines.join(", ") }),
          ];
    const said = values.filter((v): v is string => typeof v === "string");
    if (said.length > 0) parts.push(`${text("complete.facts.intake", { date: formatDay(intake.filledOn) })} ${said.join(" · ")}.`);
  }
  if (question.fact === "intake_and_inquiries" && facts.inquiries) {
    parts.push(text("complete.facts.inquiries", { name: personName, asked: facts.inquiries.asked, declined: facts.inquiries.declined }));
  }
  return parts.length > 0 ? parts.join(" ") : null;
}

/**
 * Question 12 or 13 of step 2 while it is open, as in the proef: the question, what his intake says, and the
 * three situations. A choice confirms it at once; a note can be added with Wijzigen once it stands.
 */
export function PersonQuestionRow({ completion, question, onSave }: PersonQuestionRowProps) {
  const text = useText();
  const [busy, setBusy] = useState(false);
  // The choice stays chosen while it is saved, and falls back if saving fails.
  const [picked, setPicked] = useState<string | null>(null);
  const line = intakeLine(text, question, completion);

  async function choose(value: string) {
    setPicked(value);
    setBusy(true);
    const result = await onSave(value, null);
    setBusy(false);
    if (result !== "ok") setPicked(null);
  }

  return (
    <fieldset data-question={question.number} disabled={busy} className="m-0 flex min-w-0 flex-col gap-1 border-0 px-4 py-3.5">
      <legend className="contents">
        <span className="block text-[12px] leading-[18px] text-text-muted">
          {text("complete.row.question", { number: question.number, viewpoint: question.viewpointName })}
        </span>
        <span className="mt-0.5 block text-[14px] leading-[22px] font-semibold">{question.question}</span>
      </legend>
      {line && (
        <p data-facts="" className="m-0 mt-1.5 mb-1 border-l-[3px] border-border-default bg-surface-sunken px-3 py-2 text-[12.5px] leading-[1.5] text-text-secondary">
          {wholeDates(line)}
        </p>
      )}
      {question.options.map((option) => (
        <label key={option.value} className="flex cursor-pointer items-start gap-2.5 py-1.5 text-[13.5px] leading-[1.45]">
          <input
            type="radio"
            name={`q${question.number}`}
            value={option.value}
            checked={(picked ?? question.answer?.value) === option.value}
            onChange={() => void choose(option.value)}
            className="mt-[3px] flex-none accent-interactive"
          />
          {option.label}
        </label>
      ))}
    </fieldset>
  );
}
