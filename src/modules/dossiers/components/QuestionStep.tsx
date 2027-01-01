import { useState } from "react";
import { useText } from "~/core/i18n/useText";
import { QuestionCard } from "~/core/patterns/questions/QuestionCard";
import { Button, cx } from "~/core/ui";
import {
  type Completion,
  type CompletionQuestion,
  rolesDiffer as differ,
  sharedRoleAnswer,
} from "~/modules/dossiers/completion";
import { CompletionFacts } from "~/modules/dossiers/components/CompletionFacts";

export interface QuestionStepProps {
  completion: Completion;
  question: CompletionQuestion;
  total: number;
  onSave: (
    value: string,
    note: string | null,
  ) => Promise<"ok" | "note_required" | "failed">;
  /** From Wijzigen on a row of step 1 (P.11a): the question at once, with the answer as it stands chosen. */
  startEditing?: boolean;
  /** After saving or Annuleren from a row. */
  onDone?: () => void;
  /**
   * A row in a Card flush, as the confirmed questions of step 2 (E9 3): answered it is a row without a frame
   * of its own, and Wijzigen opens the question in the row itself, so there is no card inside the card.
   */
  inRow?: boolean;
}

/**
 * One question of E9 (E9 3): a question where the roles differ, a confirmed question of step 2, and the
 * question that Wijzigen opens from a row (RoleAnswerRow). It shows the three situations at once.
 * Every answer is saved and confirmed when it is given. Nothing is confirmed for the planner. From Wijzigen
 * the answer as it stands is chosen, so Opslaan with the same answer confirms it (P.11a, replacing the empty
 * start found by the test, 2.19).
 */
export function QuestionStep({
  completion,
  question,
  total,
  onSave,
  startEditing = false,
  onDone,
  inRow = false,
}: QuestionStepProps) {
  const text = useText();
  const name = completion.personName;
  const shared = sharedRoleAnswer(question);
  const rolesDiffer = differ(question);
  const confirmed = question.answer?.confirmed === true;
  const [editing, setEditing] = useState(startEditing);
  // What stands now, or else the answer of the role: chosen, and saved with Opslaan.
  const initial = question.answer?.value ?? shared?.value ?? null;
  const [value, setValue] = useState<string | null>(initial);
  const [note, setNote] = useState(question.answer?.note ?? "");
  const [busy, setBusy] = useState(false);
  const [needsNote, setNeedsNote] = useState(false);

  const noteRequired =
    question.scope === "role" &&
    (rolesDiffer ||
      (shared !== null && value !== null && value !== shared.value));
  // A choice that needs a note, or the answer that already stands: a click on a chosen option changes nothing.
  const showSave =
    value !== null && (noteRequired || needsNote || value === initial);
  const labelOf = (v: string) =>
    question.options.find((o) => o.value === v)?.label ?? "";

  async function save(nextValue: string, nextNote: string | null) {
    setBusy(true);
    const result = await onSave(nextValue, nextNote);
    setBusy(false);
    setNeedsNote(result === "note_required");
    if (result === "ok") {
      setEditing(false);
      onDone?.();
    }
  }

  function choose(next: string) {
    setValue(next);
    const required =
      question.scope === "role" &&
      (rolesDiffer || (shared !== null && next !== shared.value));
    if (!required || note.trim()) void save(next, note.trim() || null);
  }

  if (confirmed && !editing) {
    // Answered: the question and its answer on the left, where it stands and Wijzigen on the right (rule 3).
    const answered = (
      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-1.5">
        <div className="flex min-w-0 flex-col gap-0.5">
          <p className="m-0 text-[12px] leading-[18px] text-text-muted">
            {text("complete.row.question", { number: question.number, viewpoint: question.viewpointName })}
          </p>
          <p className="m-0 text-[13px] leading-5 text-text-secondary">{question.question}</p>
          <p className="m-0 mt-0.5 text-[14px] leading-[22px] font-medium">{labelOf(question.answer!.value)}</p>
          {question.answer!.note && (
            <p className="m-0 text-[13px] leading-5 text-text-secondary">
              {question.answer!.note}
            </p>
          )}
        </div>
        <div className="flex flex-col items-end gap-1 pt-px">
          <span className="text-[12px] leading-[18px] whitespace-nowrap text-text-secondary">{text("complete.confirmed")}</span>
          <Button variant="link" onClick={() => setEditing(true)}>
            {text("complete.change")}
          </Button>
        </div>
      </div>
    );
    // Only the page reaches this, in a row: RoleAnswerRow closes the question itself once it is saved.
    return (
      <div data-question={question.number} data-confirmed="" className="px-4 py-3.5">
        {answered}
      </div>
    );
  }

  return (
    // The card of the question takes the width of the column, as every other card of E9 (720), not its own 560.
    // In a row its frame falls away, as when a row of step 1 opens (RoleAnswerRow).
    <div
      data-question={question.number}
      className={cx(
        "flex flex-col gap-2 [&>[data-card]]:max-w-none",
        inRow &&
          "px-4 py-4 [&>[data-card]]:rounded-none [&>[data-card]]:border-0 [&>[data-card]]:bg-transparent [&>[data-card]]:shadow-none [&>[data-card]>[data-card-body]]:p-0",
      )}
    >
      {question.open && (
        <p className="m-0 text-[13px] leading-5 text-text-secondary">
          {text("complete.open", { name })}
        </p>
      )}
      {question.open && shared && !rolesDiffer && (
        <p className="m-0 text-[13px] leading-5">
          <span className="text-text-muted">
            {text("complete.roleAnswer", { role: shared.roleName })}:{" "}
          </span>
          {labelOf(shared.value)}
        </p>
      )}
      {rolesDiffer && (
        <div className="flex flex-col gap-1 text-[13px] leading-5">
          <p className="m-0 text-text-secondary">
            {text("complete.roles.differ", { name })}
          </p>
          {question.roleAnswers!.map((a) => (
            <p key={a.roleId} className="m-0">
              <span className="text-text-muted">
                {text("complete.roleAnswer", { role: a.roleName })}:{" "}
              </span>
              {labelOf(a.value)}
            </p>
          ))}
        </div>
      )}
      <QuestionCard
        number={question.number}
        total={total}
        viewpointName={question.viewpointName}
        question={question.question}
        options={question.options}
        value={value}
        onChange={choose}
        note={note}
        onNoteChange={(next) => {
          setNote(next);
          setNeedsNote(false);
        }}
        noteRequired={noteRequired || needsNote}
        hints={question.hints}
        facts={
          question.fact ? (
            <CompletionFacts fact={question.fact} completion={completion} />
          ) : undefined
        }
        source={completion.source}
      />
      {(showSave || onDone) && (
        <div className="mt-1 flex flex-wrap gap-2">
          {showSave && value !== null && (
            <Button
              loading={busy}
              disabled={(noteRequired || needsNote) && !note.trim()}
              onClick={() => void save(value, note.trim() || null)}
            >
              {text("common.save")}
            </Button>
          )}
          {onDone && (
            <Button variant="ghost" onClick={onDone}>
              {text("common.cancel")}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
