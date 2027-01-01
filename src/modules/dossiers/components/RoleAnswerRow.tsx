import { useState } from "react";
import { formatMomentDate } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { Button } from "~/core/ui";
import {
  type Completion,
  type CompletionQuestion,
  sharedRoleAnswer,
} from "~/modules/dossiers/completion";
import { termsFactLines } from "~/modules/dossiers/components/CompletionFacts";
import { QuestionStep } from "~/modules/dossiers/components/QuestionStep";

export interface RoleAnswerRowProps {
  completion: Completion;
  question: CompletionQuestion;
  total: number;
  onSave: (
    value: string,
    note: string | null,
  ) => Promise<"ok" | "note_required" | "failed">;
}

/**
 * One question of step 1 to read (E9 3, P.11a): the question, the answer of the role with its note, and from
 * which role, by whom and when. At 7, 8 and 9 the facts of the agreement with this person stand next to it.
 * Wijzigen opens the question itself; another answer is a deviation with a note.
 */
export function RoleAnswerRow({
  completion,
  question,
  total,
  onSave,
}: RoleAnswerRowProps) {
  const text = useText();
  const [editing, setEditing] = useState(false);
  const shared = sharedRoleAnswer(question);
  const labelOf = (v: string) =>
    question.options.find((o) => o.value === v)?.label ?? "";

  if (editing) {
    // The question opens in the row itself: its frame falls away, so there is no card inside the card (rule 4).
    return (
      <div className="px-4 py-4 [&_[data-card-body]]:p-0 [&_[data-card]]:max-w-none [&_[data-card]]:rounded-none [&_[data-card]]:border-0 [&_[data-card]]:bg-transparent [&_[data-card]]:shadow-none">
        <QuestionStep
          completion={completion}
          question={question}
          total={total}
          onSave={onSave}
          startEditing
          onDone={() => setEditing(false)}
        />
      </div>
    );
  }

  const own =
    question.answer && question.answer.source !== "role"
      ? question.answer
      : null;
  const facts = question.open
    ? termsFactLines(text, question.fact, completion.facts)
    : [];
  const answer = own ?? (shared ? { value: shared.value, note: shared.note } : null);
  // As in the proef: the viewpoint small, the question, the answer as it stands, and where it came from.
  return (
    <div
      data-question={question.number}
      data-row=""
      data-confirmed={question.answer?.confirmed ? "" : undefined}
      className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-1.5 px-4 py-3.5"
    >
      <div className="flex min-w-0 flex-col gap-0.5">
        <p className="m-0 text-[12px] leading-[18px] text-text-muted">
          {text("complete.row.question", { number: question.number, viewpoint: question.viewpointName })}
        </p>
        <p className="m-0 text-[13px] leading-5 text-text-secondary">{question.question}</p>
        {answer && <p className="m-0 mt-0.5 text-[14px] leading-[22px] font-medium">{labelOf(answer.value)}</p>}
        {own ? (
          <p className="m-0 text-[12px] leading-[18px] text-text-muted">
            {own.note ? text("complete.row.deviated", { note: own.note }) : text("complete.row.deviatedNoNote")}
          </p>
        ) : (
          shared && (
            <>
              {shared.note && <p className="m-0 text-[13px] leading-5 text-text-secondary">{shared.note}</p>}
              <p className="m-0 text-[12px] leading-[18px] text-text-muted">
                {text("complete.row.source", {
                  role: shared.roleName,
                  name: shared.answeredBy ?? "",
                  date: shared.answeredAt ? formatMomentDate(shared.answeredAt) : "",
                })}
              </p>
            </>
          )
        )}
      </div>
      {/* Where the row stands and its handling, on the right as on every row (rule 3). */}
      <div className="flex flex-col items-end gap-1 pt-px">
        {question.answer?.confirmed && (
          <span className={own ? "text-[12px] leading-[18px] font-semibold whitespace-nowrap text-interactive" : "text-[12px] leading-[18px] whitespace-nowrap text-text-secondary"}>
            {text(own ? "complete.deviated" : "complete.confirmed")}
          </span>
        )}
        <Button variant="link" onClick={() => setEditing(true)}>
          {text("complete.change")}
        </Button>
      </div>
      {facts.length > 0 && (
        // The facts of his own agreement, across the row; they choose no answer.
        <p data-facts="" className="col-span-2 m-0 border-l-[3px] border-border-default bg-surface-sunken px-3 py-2 text-[12.5px] leading-[1.5] text-text-secondary">
          {text("complete.facts.row")} {facts.join(" ")}
        </p>
      )}
    </div>
  );
}
