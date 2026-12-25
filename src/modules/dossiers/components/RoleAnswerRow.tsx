import { useState } from "react";
import { formatMomentDate } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { Button } from "~/core/ui";
import { type Completion, type CompletionQuestion, sharedRoleAnswer } from "~/modules/dossiers/completion";
import { termsFactLines } from "~/modules/dossiers/components/CompletionFacts";
import { QuestionStep } from "~/modules/dossiers/components/QuestionStep";

export interface RoleAnswerRowProps {
  completion: Completion;
  question: CompletionQuestion;
  total: number;
  onSave: (value: string, note: string | null) => Promise<"ok" | "note_required" | "failed">;
}

/**
 * One question of step 1 to read (E9 3, P.11a): the question, the answer of the role with its note, and from
 * which role, by whom and when. At 7, 8 and 9 the facts of the agreement with this person stand next to it.
 * Wijzigen opens the question itself; another answer is a deviation with a note.
 */
export function RoleAnswerRow({ completion, question, total, onSave }: RoleAnswerRowProps) {
  const text = useText();
  const [editing, setEditing] = useState(false);
  const shared = sharedRoleAnswer(question);
  const labelOf = (v: string) => question.options.find((o) => o.value === v)?.label ?? "";

  if (editing) {
    return <QuestionStep completion={completion} question={question} total={total} onSave={onSave} startEditing onDone={() => setEditing(false)} />;
  }

  const own = question.answer && question.answer.source !== "role" ? question.answer : null;
  const facts = question.open ? termsFactLines(text, question.fact, completion.facts) : [];
  return (
    <div data-question={question.number} data-row="" data-confirmed={question.answer?.confirmed ? "" : undefined} className="flex flex-col gap-1 border-b border-border-subtle py-3 last:border-b-0">
      <p className="m-0 text-[12px] text-text-muted">
        {text("question.progress", { number: question.number, total })} · {text("question.viewpoint", { name: question.viewpointName })}
      </p>
      <p className="m-0 text-[15px] leading-[22px] font-medium">{question.question}</p>
      {own ? (
        <>
          <p className="m-0 text-[14px] leading-[22px]">{labelOf(own.value)}</p>
          {own.note && <p className="m-0 text-[13px] leading-5 text-text-secondary">{own.note}</p>}
          {shared && (
            <p className="m-0 text-[13px] leading-5 text-text-muted">
              {text("complete.roleAnswer", { role: shared.roleName })}: {labelOf(shared.value)}
            </p>
          )}
        </>
      ) : (
        shared && (
          <>
            <p className="m-0 text-[14px] leading-[22px]">{labelOf(shared.value)}</p>
            {shared.note && <p className="m-0 text-[13px] leading-5 text-text-secondary">{shared.note}</p>}
          </>
        )
      )}
      {shared && (
        <p className="m-0 text-[12px] text-text-muted">
          {text("complete.row.source", {
            role: shared.roleName,
            name: shared.answeredBy ?? "",
            date: shared.answeredAt ? formatMomentDate(shared.answeredAt) : "",
          })}
        </p>
      )}
      {facts.length > 0 && (
        <div data-facts className="mt-1 rounded-md border border-border-subtle p-3 text-[13px] leading-5">
          <p className="m-0 mb-1 font-medium">{text("complete.facts.row", { name: completion.personName })}</p>
          {facts.map((line) => (
            <p key={line} className="m-0 text-text-secondary">{line}</p>
          ))}
        </div>
      )}
      <div className="mt-1 flex items-center gap-3">
        {question.answer?.confirmed && <span className="text-[13px] text-text-secondary">{text("complete.confirmed")}</span>}
        <Button variant="ghost" size="sm" onClick={() => setEditing(true)}>
          {text("complete.change")}
        </Button>
      </div>
    </div>
  );
}
