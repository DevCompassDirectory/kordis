import { useState } from "react";
import { useText } from "~/core/i18n/useText";
import { QuestionCard } from "~/core/patterns/questions/QuestionCard";
import { Button, Card } from "~/core/ui";
import { type Completion, type CompletionQuestion, rolesDiffer as differ, sharedRoleAnswer } from "~/modules/dossiers/completion";
import { CompletionFacts } from "~/modules/dossiers/components/CompletionFacts";

export interface QuestionStepProps {
  completion: Completion;
  question: CompletionQuestion;
  total: number;
  onSave: (value: string, note: string | null) => Promise<"ok" | "note_required" | "failed">;
  /** From Wijzigen on a row of step 1 (P.11a): the question at once, with the answer as it stands chosen. */
  startEditing?: boolean;
  /** After saving or Annuleren from a row. */
  onDone?: () => void;
}

/**
 * One question of E9 (E9 3). A question the role answered and that is not open asks one tap: it holds for
 * this person too, or it is different, with the three situations and a note. Question 7, 8 and 9, a
 * question where the roles differ and the questions per person show the three situations at once.
 * Every answer is saved and confirmed when it is given. Nothing is confirmed for the planner. From Wijzigen
 * the answer as it stands is chosen, so Opslaan with the same answer confirms it (P.11a, replacing the empty
 * start found by the test, 2.19).
 */
export function QuestionStep({ completion, question, total, onSave, startEditing = false, onDone }: QuestionStepProps) {
  const text = useText();
  const name = completion.personName;
  const shared = sharedRoleAnswer(question);
  const rolesDiffer = differ(question);
  const confirmed = question.answer?.confirmed === true;
  const tapOnly = question.scope === "role" && !question.open && shared !== null;
  const [editing, setEditing] = useState(startEditing);
  // What stands now, or else the answer of the role: chosen, and saved with Opslaan.
  const initial = question.answer?.value ?? shared?.value ?? null;
  const [value, setValue] = useState<string | null>(initial);
  const [note, setNote] = useState(question.answer?.note ?? "");
  const [busy, setBusy] = useState(false);
  const [needsNote, setNeedsNote] = useState(false);

  const noteRequired = question.scope === "role" && (rolesDiffer || (shared !== null && value !== null && value !== shared.value));
  // A choice that needs a note, or the answer that already stands: a click on a chosen option changes nothing.
  const showSave = value !== null && (noteRequired || needsNote || value === initial);
  const labelOf = (v: string) => question.options.find((o) => o.value === v)?.label ?? "";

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
    const required = question.scope === "role" && (rolesDiffer || (shared !== null && next !== shared.value));
    if (!required || note.trim()) void save(next, note.trim() || null);
  }

  const header = (
    <p className="m-0 mb-2 text-[12px] text-text-muted">
      {text("question.progress", { number: question.number, total })} · {text("question.viewpoint", { name: question.viewpointName })}
    </p>
  );

  if (confirmed && !editing) {
    return (
      <Card data-question={question.number} data-confirmed>
        {header}
        <p className="m-0 text-[15px] leading-[22px] font-medium">{question.question}</p>
        <p className="m-0 mt-1 text-[14px] leading-[22px]">{labelOf(question.answer!.value)}</p>
        {question.answer!.note && <p className="m-0 mt-1 text-[13px] leading-5 text-text-secondary">{question.answer!.note}</p>}
        <div className="mt-3 flex items-center gap-3">
          <span className="text-[13px] text-text-secondary">{text("complete.confirmed")}</span>
          <Button variant="ghost" size="sm" onClick={() => setEditing(true)}>
            {text("complete.change")}
          </Button>
        </div>
      </Card>
    );
  }

  if (tapOnly && !editing && shared) {
    return (
      <Card data-question={question.number}>
        {header}
        <p className="m-0 text-[15px] leading-[22px] font-medium">{question.question}</p>
        <p className="m-0 mt-2 text-[12px] text-text-muted">{text("complete.roleAnswer", { role: shared.roleName })}</p>
        <p className="m-0 text-[14px] leading-[22px]">{labelOf(shared.value)}</p>
        {shared.note && <p className="m-0 mt-1 text-[13px] leading-5 text-text-secondary">{shared.note}</p>}
        <div className="mt-3 flex flex-wrap gap-2">
          <Button loading={busy} onClick={() => void save(shared.value, null)}>
            {text("complete.same", { name })}
          </Button>
          <Button variant="secondary" onClick={() => { setValue(null); setEditing(true); }}>
            {text("complete.different", { name })}
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <div data-question={question.number} className="flex flex-col gap-2">
      {question.open && <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("complete.open", { name })}</p>}
      {question.open && shared && !rolesDiffer && (
        <p className="m-0 text-[13px] leading-5">
          <span className="text-text-muted">{text("complete.roleAnswer", { role: shared.roleName })}: </span>
          {labelOf(shared.value)}
        </p>
      )}
      {rolesDiffer && (
        <div className="flex flex-col gap-1 text-[13px] leading-5">
          <p className="m-0 text-text-secondary">{text("complete.roles.differ", { name })}</p>
          {question.roleAnswers!.map((a) => (
            <p key={a.roleId} className="m-0">
              <span className="text-text-muted">{text("complete.roleAnswer", { role: a.roleName })}: </span>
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
        onNoteChange={(next) => { setNote(next); setNeedsNote(false); }}
        noteRequired={noteRequired || needsNote}
        hints={question.hints}
        facts={question.fact ? <CompletionFacts fact={question.fact} completion={completion} /> : undefined}
        source={completion.source}
      />
      {(showSave || onDone) && (
        <div className="flex flex-wrap gap-2">
          {showSave && value !== null && (
            <Button loading={busy} disabled={(noteRequired || needsNote) && !note.trim()} onClick={() => void save(value, note.trim() || null)}>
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
