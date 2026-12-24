// The eleven questions of a role (E11 deel 2): one per screen, each answer kept at once. An answer from an
// earlier role is a proposal until it is confirmed. There is no outcome here: that only exists per person.
// Once all eleven are answered the questions fold away behind a button; answering the last one folds them too.
import { useState } from "react";
import "~/core/i18n/roles";
import { useText } from "~/core/i18n/useText";
import { AutosaveStatus, QuestionCard } from "~/core/patterns";
import { Button, InlineNotice } from "~/core/ui";
import { answerQuestion, type RoleAnswer, type RoleQuestion } from "~/modules/projects/roles";

interface Props {
  roleId: string;
  questions: RoleQuestion[];
  answers: RoleAnswer[];
  lockedDossiers: number;
  onSaved: () => void;
}

type Saving = "idle" | "saving" | "saved" | "failed";

export function RoleQuestions({ roleId, questions, answers, lockedDossiers, onSaved }: Props) {
  const text = useText();
  const [index, setIndex] = useState(() => {
    const open = questions.findIndex((q) => !answers.some((a) => a.questionId === q.id && !a.isProposal));
    return open === -1 ? 0 : open;
  });
  const [local, setLocal] = useState<Record<string, RoleAnswer>>(() => Object.fromEntries(answers.map((a) => [a.questionId, a])));
  const [notes, setNotes] = useState<Record<string, string>>(() => Object.fromEntries(answers.map((a) => [a.questionId, a.note ?? ""])));
  const [saving, setSaving] = useState<Saving>("idle");
  const [changed, setChanged] = useState(false);
  const [retry, setRetry] = useState<(() => void) | null>(null);
  const [open, setOpen] = useState(() => !questions.every((q) => answers.some((a) => a.questionId === q.id && !a.isProposal)));

  const question = questions[index];
  if (!question) return null;
  const answer = local[question.id];
  const note = notes[question.id] ?? "";
  const answered = questions.filter((q) => local[q.id] && !local[q.id]!.isProposal).length;
  const proposals = questions.filter((q) => local[q.id]?.isProposal).length;

  async function save(q: RoleQuestion, value: string, withNote: string) {
    setSaving("saving");
    try {
      const outcome = await answerQuestion(roleId, q.id, value, withNote);
      if (outcome !== "ok") throw new Error(outcome);
      setLocal((current) => {
        const next = {
          ...current,
          [q.id]: {
            questionId: q.id,
            value,
            note: withNote.trim() || null,
            isProposal: false,
          },
        };
        const doneBefore = questions.every((x) => current[x.id] && !current[x.id]!.isProposal);
        const doneNow = questions.every((x) => next[x.id] && !next[x.id]!.isProposal);
        if (doneNow && !doneBefore) setOpen(false);
        return next;
      });
      setSaving("saved");
      setRetry(null);
      setChanged(true);
      onSaved();
    } catch {
      setSaving("failed");
      setRetry(() => () => void save(q, value, withNote));
    }
  }

  // A note is kept when you go to another question, if there is an answer to keep it with.
  function go(to: number) {
    const current = local[question!.id];
    if (current && (current.note ?? "") !== note.trim()) void save(question!, current.value, note);
    setIndex(to);
  }

  return (
    <section data-role-questions="" className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <h2 className="m-0 text-[17px] leading-[26px] font-semibold">{text("role.part2")}</h2>
        <p className="m-0 text-[14px] leading-[22px] text-text-secondary">{text("role.part2.lead")}</p>
      </div>
      {proposals > 0 && <InlineNotice variant="neutral" title={text("role.part2.proposal")} />}
      {answered === questions.length && (
        <div data-questions-done="" className="flex flex-wrap items-center gap-3">
          <InlineNotice variant="neutral" title={text("role.part2.done")} />
          <Button
            onClick={() => {
              if (open) go(index);
              setOpen(!open);
            }}
            aria-expanded={open}
          >
            {text(open ? "role.part2.close" : "role.part2.review")}
          </Button>
        </div>
      )}
      {changed && lockedDossiers > 0 && <InlineNotice variant="neutral" title={text("role.answersChanged", { count: lockedDossiers })} />}
      {open && (
        <>
          <QuestionCard
            number={index + 1}
            total={questions.length}
            viewpointName={question.viewpointName}
            question={question.question}
            options={question.options}
            value={answer?.value ?? null}
            onChange={(value) => void save(question, value, note)}
            note={note}
            onNoteChange={(value) => setNotes((current) => ({ ...current, [question.id]: value }))}
            hints={question.hints}
            source={question.source}
            facts={
              question.help || question.reviewAtCompletion || answer?.isProposal ? (
                <div className="flex flex-col gap-2">
                  {question.help && <p className="m-0 text-[13px] leading-5 text-text-secondary">{question.help}</p>}
                  {question.reviewAtCompletion && (
                    <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("role.part2.terms")}</p>
                  )}
                  {answer?.isProposal && (
                    <div data-proposal="" className="flex flex-wrap items-center gap-3">
                      <span className="text-[13px] leading-5 text-text-secondary">{text("role.part2.proposed")}</span>
                      <Button onClick={() => void save(question, answer.value, note)}>{text("role.part2.confirm")}</Button>
                    </div>
                  )}
                </div>
              ) : undefined
            }
          />
          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={() => go(index - 1)} disabled={index === 0}>
              {text("question.previous")}
            </Button>
            <Button variant="primary" onClick={() => go(index + 1)} disabled={index === questions.length - 1}>
              {text("question.next")}
            </Button>
            <AutosaveStatus state={saving} onRetry={retry ?? undefined} />
          </div>
        </>
      )}
      {!open && <AutosaveStatus state={saving} onRetry={retry ?? undefined} />}
    </section>
  );
}
