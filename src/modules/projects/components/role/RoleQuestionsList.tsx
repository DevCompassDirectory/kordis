// De elf vragen (O.48, E11 deel 2, .qlist in de proef): one row per question with its number, the question, the
// answer or Nog geen antwoord, and Na te lopen when it came from an earlier project. A row opens in place with the
// three answers, Toelichting toevoegen, the examples of the sector and the source. A choice closes the row; the page
// then opens the next open one. It keeps nothing itself: the page holds the draft (roleDraft) and saves it.
import { useEffect, useRef } from "react";
import "~/core/i18n/roles";
import { useText } from "~/core/i18n/useText";
import { SourceNote } from "~/core/patterns/evidence/SourceNote";
import { Button, Card, ChoiceGroup, Disclosure, Field, InfoTip, Pill, Textarea, cx } from "~/core/ui";
import type { RoleQuestion } from "~/modules/projects/roles";
import type { DraftAnswer } from "./roleDraft";

export interface RoleQuestionsListProps {
  questions: RoleQuestion[];
  answers: Record<string, DraftAnswer>;
  /** The questions whose answer is a proposal from an earlier project. */
  review: string[];
  open: string | null;
  onOpen: (questionId: string | null) => void;
  onChoose: (questionId: string, value: string) => void;
  onNote: (questionId: string, note: string) => void;
}

export function RoleQuestionsList({ questions, answers, review, open, onOpen, onChoose, onNote }: RoleQuestionsListProps) {
  const text = useText();
  const answered = questions.filter((q) => answers[q.id]).length;
  const toReview = questions.filter((q) => review.includes(q.id)).length;
  const openRow = useRef<HTMLLIElement>(null);

  // The question open when the page comes up stays where it is: the page starts at the top, with Naam.
  const first = useRef(open);
  useEffect(() => {
    if (open === first.current) return;
    first.current = null;
    // The question that opens after a choice comes into view, without a jump when it is there already.
    openRow.current?.scrollIntoView?.({ block: "nearest", behavior: "smooth" });
  }, [open]);

  return (
    <Card
      title={text("role.questions")}
      tip={<InfoTip text={text("role.questions.tip")} />}
      action={
        <Pill tone={toReview > 0 ? "neutral" : "brand"}>
          {toReview > 0 ? text("role.questions.review", { count: toReview }) : text("role.questions.progress", { count: answered })}
        </Pill>
      }
      flush
      footer={<p className="m-0 text-[13px] leading-5 text-text-secondary">{text("role.questions.foot")}</p>}
    >
      <ol data-questions="" className="m-0 list-none p-0">
        {questions.map((q, index) => {
          const answer = answers[q.id];
          const isOpen = open === q.id;
          const proposal = review.includes(q.id);
          const label = q.options.find((o) => o.value === answer?.value)?.label;
          return (
            <li
              key={q.id}
              ref={isOpen ? openRow : undefined}
              data-question={index + 1}
              data-open={isOpen || undefined}
              className={cx("border-t border-border-subtle first:border-t-0", isOpen && "bg-surface-sunken/40")}
            >
              <div className="grid grid-cols-[24px_minmax(0,1fr)] gap-x-3 gap-y-2 px-4 py-3.5 sm:grid-cols-[28px_minmax(0,1fr)_auto] sm:px-5">
                <span
                  aria-hidden="true"
                  className={cx(
                    "flex size-6 items-center justify-center rounded-full text-[12px] leading-none font-semibold",
                    answer && !proposal ? "bg-interactive-subtle text-interactive" : "bg-surface-sunken text-text-secondary",
                  )}
                >
                  {index + 1}
                </span>
                <div className="flex min-w-0 flex-col gap-0.5">
                  <p className="m-0 text-[14px] leading-5 font-medium">{q.question}</p>
                  <p className={cx("m-0 flex flex-wrap items-center gap-2 text-[13px] leading-5", label ? "text-text-primary" : "text-text-muted")}>
                    <span>{label ?? text("role.questions.none")}</span>
                    {proposal && <Pill>{text("role.questions.toReview")}</Pill>}
                  </p>
                </div>
                <div className="col-start-2 sm:col-start-3 sm:row-start-1">
                  <Button variant="link" size="sm" onClick={() => onOpen(isOpen ? null : q.id)} aria-expanded={isOpen}>
                    {isOpen ? text("role.questions.close") : text(answer ? "role.questions.change" : "role.questions.answer")}
                  </Button>
                </div>
              </div>
              {isOpen && (
                <div className="flex flex-col gap-3 px-4 pb-4 sm:pr-5 sm:pl-[60px]">
                  {proposal && <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("role.questions.reviewHint")}</p>}
                  {q.help && <p className="m-0 text-[13px] leading-5 text-text-secondary">{q.help}</p>}
                  {q.reviewAtCompletion && <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("role.questions.terms")}</p>}
                  <Field label={q.question} hideLabel>
                    <ChoiceGroup name={`question-${index + 1}`} value={proposal ? null : (answer?.value ?? null)} onChange={(value) => onChoose(q.id, value)} options={q.options} />
                  </Field>
                  {answer && (
                    <Disclosure summary={text("role.questions.note")} defaultOpen={answer.note.trim() !== ""}>
                      <Field label={text("role.questions.note")} hideLabel optional>
                        <Textarea name={`question-${index + 1}-note`} value={answer.note} onChange={(note) => onNote(q.id, note)} rows={3} />
                      </Field>
                    </Disclosure>
                  )}
                  {q.hints.length > 0 && (
                    <Disclosure summary={text("question.examples")}>
                      <ul className="m-0 list-disc pl-[18px] text-[13px] leading-5 text-text-secondary">
                        {q.hints.map((hint, i) => (
                          <li key={i}>{hint}</li>
                        ))}
                      </ul>
                    </Disclosure>
                  )}
                  <SourceNote source={q.source} />
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </Card>
  );
}
