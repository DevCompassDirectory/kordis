// The eleven questions of a role (E11 deel 2), each answer kept at once. There is no outcome here: that only
// exists per person. Three views:
// - the overview: every question with its answer and Wijzigen. Answers from an earlier role are a proposal;
//   Alles klopt voor dit project confirms them all at once, so the planner does not walk through eleven screens.
// - one question per screen, for a new role or after Wijzigen.
// - folded away, once all eleven are answered (also right after the last one), with Antwoorden bekijken.
import { useState } from "react";
import "~/core/i18n/roles";
import { useText } from "~/core/i18n/useText";
import { AutosaveStatus, QuestionCard } from "~/core/patterns";
import { Button, InlineNotice, useToast } from "~/core/ui";
import {
  answerQuestion,
  type RoleAnswer,
  type RoleQuestion,
} from "~/modules/projects/roles";

interface Props {
  roleId: string;
  questions: RoleQuestion[];
  answers: RoleAnswer[];
  lockedDossiers: number;
  onSaved: () => void;
}

type Saving = "idle" | "saving" | "saved" | "failed";
type View = "folded" | "overview" | "card";

const isDone = (
  questions: RoleQuestion[],
  answers: Record<string, RoleAnswer>,
) => questions.every((q) => answers[q.id] && !answers[q.id]!.isProposal);

export function RoleQuestions({
  roleId,
  questions,
  answers,
  lockedDossiers,
  onSaved,
}: Props) {
  const text = useText();
  const toast = useToast();
  const [local, setLocal] = useState<Record<string, RoleAnswer>>(() =>
    Object.fromEntries(answers.map((a) => [a.questionId, a])),
  );
  const [notes, setNotes] = useState<Record<string, string>>(() =>
    Object.fromEntries(answers.map((a) => [a.questionId, a.note ?? ""])),
  );
  const [index, setIndex] = useState(() => {
    const open = questions.findIndex(
      (q) => !answers.some((a) => a.questionId === q.id && !a.isProposal),
    );
    return open === -1 ? 0 : open;
  });
  const [view, setView] = useState<View>(() =>
    isDone(questions, local)
      ? "folded"
      : answers.some((a) => a.isProposal)
        ? "overview"
        : "card",
  );
  const [saving, setSaving] = useState<Saving>("idle");
  const [confirming, setConfirming] = useState(false);
  const [changed, setChanged] = useState(false);
  const [retry, setRetry] = useState<(() => void) | null>(null);

  const question = questions[index];
  if (!question) return null;
  const answer = local[question.id];
  const note = notes[question.id] ?? "";
  const done = isDone(questions, local);
  const proposals = questions.filter((q) => local[q.id]?.isProposal);

  const keep = (
    current: Record<string, RoleAnswer>,
    q: RoleQuestion,
    value: string,
    withNote: string,
  ) => ({
    ...current,
    [q.id]: {
      questionId: q.id,
      value,
      note: withNote.trim() || null,
      isProposal: false,
    },
  });

  async function save(q: RoleQuestion, value: string, withNote: string) {
    setSaving("saving");
    try {
      const outcome = await answerQuestion(roleId, q.id, value, withNote);
      if (outcome !== "ok") throw new Error(outcome);
      setLocal((current) => {
        const next = keep(current, q, value, withNote);
        if (isDone(questions, next) && !isDone(questions, current))
          setView("folded");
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

  // Alles klopt voor dit project: every proposal becomes the answer for this project, one after the other.
  async function confirmAll() {
    setConfirming(true);
    setSaving("saving");
    let next = local;
    try {
      for (const q of proposals) {
        const proposal = local[q.id]!;
        const outcome = await answerQuestion(
          roleId,
          q.id,
          proposal.value,
          notes[q.id] ?? proposal.note ?? "",
        );
        if (outcome !== "ok") throw new Error(outcome);
        next = keep(
          next,
          q,
          proposal.value,
          notes[q.id] ?? proposal.note ?? "",
        );
      }
      setSaving("saved");
      setRetry(null);
      setChanged(true);
      toast.confirm(text("role.part2.confirmAll.done"));
      if (isDone(questions, next)) setView("folded");
    } catch {
      setSaving("failed");
      setRetry(() => () => void confirmAll());
    } finally {
      setLocal(next);
      setConfirming(false);
      onSaved();
    }
  }

  // A note is kept when you leave a question, if there is an answer to keep it with.
  function leave() {
    const current = local[question!.id];
    if (current && (current.note ?? "") !== note.trim())
      void save(question!, current.value, note);
  }
  const go = (to: number) => {
    leave();
    setIndex(to);
  };
  const toOverview = () => {
    leave();
    setView("overview");
  };

  return (
    <section
      data-role-questions=""
      data-view={view}
      className="flex flex-col gap-4"
    >
      <div className="flex flex-col gap-1.5">
        <h2 className="m-0 text-[17px] leading-[26px] font-semibold">
          {text("role.part2")}
        </h2>
        <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
          {text("role.part2.lead")}
        </p>
      </div>
      {changed && lockedDossiers > 0 && (
        <InlineNotice
          variant="neutral"
          title={text("role.answersChanged", { count: lockedDossiers })}
        />
      )}

      {view === "folded" && (
        <div
          data-questions-done=""
          className="flex flex-wrap items-center gap-3"
        >
          <InlineNotice variant="neutral" title={text("role.part2.done")} />
          <Button onClick={() => setView("overview")} aria-expanded={false}>
            {text("role.part2.review")}
          </Button>
        </div>
      )}

      {view === "overview" && (
        <>
          {proposals.length > 0 && (
            <div data-proposals="" className="flex flex-col items-start gap-3">
              <InlineNotice
                variant="neutral"
                title={text("role.part2.proposal")}
                body={text("role.part2.confirmAll.hint")}
              />
              <Button
                variant="primary"
                onClick={() => void confirmAll()}
                loading={confirming}
              >
                {text("role.part2.confirmAll")}
              </Button>
            </div>
          )}
          <ol
            data-questions-overview=""
            className="m-0 flex list-none flex-col gap-2 p-0"
          >
            {questions.map((q, i) => {
              const a = local[q.id];
              const label = a
                ? q.options.find((o) => o.value === a.value)?.label
                : null;
              return (
                <li
                  key={q.id}
                  data-question={q.id}
                  className="flex items-start gap-4 rounded-md border border-border-subtle bg-surface-raised px-4 py-3"
                >
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <span className="flex flex-wrap items-center gap-2 text-[12px] leading-4 text-text-muted tabular-nums">
                      {text("question.progress", {
                        number: i + 1,
                        total: questions.length,
                      })}
                      {a?.isProposal && (
                        <span className="inline-flex h-[20px] items-center rounded-sm border border-border-subtle bg-surface-sunken px-1.5 text-text-secondary">
                          {text("role.part2.proposedShort")}
                        </span>
                      )}
                    </span>
                    <span className="text-[14px] leading-5 font-medium">
                      {q.question}
                    </span>
                    <span
                      className={
                        label
                          ? "text-[14px] leading-5 text-text-secondary"
                          : "text-[14px] leading-5 text-text-muted"
                      }
                    >
                      {label ?? text("role.part2.unanswered")}
                    </span>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => {
                      setIndex(i);
                      setView("card");
                    }}
                  >
                    {text("common.edit")}
                  </Button>
                </li>
              );
            })}
          </ol>
          <div className="flex flex-wrap items-center gap-3">
            {done && (
              <Button onClick={() => setView("folded")}>
                {text("role.part2.close")}
              </Button>
            )}
            <AutosaveStatus state={saving} onRetry={retry ?? undefined} />
          </div>
        </>
      )}

      {view === "card" && (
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
            onNoteChange={(value) =>
              setNotes((current) => ({ ...current, [question.id]: value }))
            }
            hints={question.hints}
            source={question.source}
            facts={
              question.help ||
              question.reviewAtCompletion ||
              answer?.isProposal ? (
                <div className="flex flex-col gap-2">
                  {question.help && (
                    <p className="m-0 text-[13px] leading-5 text-text-secondary">
                      {question.help}
                    </p>
                  )}
                  {question.reviewAtCompletion && (
                    <p className="m-0 text-[13px] leading-5 text-text-secondary">
                      {text("role.part2.terms")}
                    </p>
                  )}
                  {answer?.isProposal && (
                    <div
                      data-proposal=""
                      className="flex flex-wrap items-center gap-3"
                    >
                      <span className="text-[13px] leading-5 text-text-secondary">
                        {text("role.part2.proposed")}
                      </span>
                      <Button
                        onClick={() => void save(question, answer.value, note)}
                      >
                        {text("role.part2.confirm")}
                      </Button>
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
            <Button
              variant="primary"
              onClick={() => go(index + 1)}
              disabled={index === questions.length - 1}
            >
              {text("question.next")}
            </Button>
            <Button variant="ghost" onClick={toOverview}>
              {text("role.part2.overview")}
            </Button>
            <AutosaveStatus state={saving} onRetry={retry ?? undefined} />
          </div>
        </>
      )}
    </section>
  );
}
