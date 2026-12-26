// One question of the intake (F2 3 and 4): the question, why it is asked, and the answer. When renewing,
// the previous answer with its date and the choice Klopt nog or Is veranderd; never one button for all.
import "~/core/i18n/intake";
import { formatMomentDate } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import {
  Checkbox,
  ChoiceGroup,
  Disclosure,
  Field,
  NumberInput,
} from "~/core/ui";
import type {
  IntakeAnswer,
  IntakeQuestion as Question,
} from "~/modules/passport/intake";
import {
  answerLabel,
  type Problem,
  type QuestionChange,
} from "~/modules/passport/intakeForm";

export interface IntakeQuestionProps {
  question: Question;
  index: number;
  answer: IntakeAnswer | undefined;
  onAnswer: (answer: IntakeAnswer | undefined) => void;
  problem: Problem | null;
  /** When renewing. */
  renewal?: {
    change: QuestionChange;
    previous: IntakeAnswer | undefined;
    filledAt: string;
    choice: "same" | "changed" | undefined;
    onChoose: (choice: "same" | "changed") => void;
  };
}

const problemKey = {
  skipped: "intake.skipped",
  choose: "intake.renew.choose",
  year: "intake.year.error",
} as const;

function AnswerInput({
  question,
  answer,
  onAnswer,
}: Pick<IntakeQuestionProps, "question" | "answer" | "onAnswer">) {
  const text = useText();
  if (question.type === "year")
    return (
      <div className="w-[140px]">
        <Field label={text("intake.year.label")}>
          <NumberInput
            name={question.key}
            value={typeof answer === "number" ? answer : null}
            onChange={(v) => onAnswer(v ?? undefined)}
          />
        </Field>
      </div>
    );
  if (question.type === "single")
    return (
      <ChoiceGroup
        name={question.key}
        value={typeof answer === "string" ? answer : null}
        onChange={(v) => onAnswer(v)}
        options={question.options}
        labelledBy={`intake-${question.key}-label`}
      />
    );
  const chosen = Array.isArray(answer) ? answer : [];
  return (
    <div
      className="flex flex-col gap-2"
      role="group"
      aria-labelledby={`intake-${question.key}-label`}
    >
      <p className="m-0 text-[13px] leading-5 text-text-secondary">
        {text("intake.multiple.hint")}
      </p>
      {question.options.map((o) => (
        <Checkbox
          key={o.value}
          name={`${question.key}-${o.value}`}
          checked={chosen.includes(o.value)}
          onChange={(on) => {
            const next = on
              ? [...chosen, o.value]
              : chosen.filter((v) => v !== o.value);
            onAnswer(
              next.length
                ? question.options
                    .map((x) => x.value)
                    .filter((v) => next.includes(v))
                : undefined,
            );
          }}
        >
          {o.label}
        </Checkbox>
      ))}
    </div>
  );
}

export function IntakeQuestion({
  question,
  index,
  answer,
  onAnswer,
  problem,
  renewal,
}: IntakeQuestionProps) {
  const text = useText();
  const asksChoice = renewal?.change === "same";
  const showInput = !asksChoice || renewal?.choice === "changed";
  return (
    <section
      id={`intake-${question.key}`}
      tabIndex={-1}
      data-question={question.key}
      data-problem={problem ?? undefined}
      className="flex scroll-mt-24 flex-col gap-3 border-b border-border-subtle py-5 outline-none first:pt-0"
    >
      <h3
        id={`intake-${question.key}-label`}
        className="m-0 text-[15px] leading-6 font-semibold"
      >
        {index + 1}. {question.question}
      </h3>
      {/* The explanation keeps its own quiet colour: Disclosure no longer sets one. */}
      <Disclosure summary={text("intake.why")}>
        <p className="m-0 text-[13px] leading-5 text-text-secondary">
          {question.help}
        </p>
      </Disclosure>
      {question.key === "tax_treatment" && (
        <p className="m-0 text-[13px] leading-5 text-text-secondary">
          {text("intake.tax.unknown")}
        </p>
      )}
      {renewal?.change === "new" && (
        <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
          {text("intake.renew.newQuestion")}
        </p>
      )}
      {renewal?.change === "changed" && (
        <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
          {text("intake.renew.changedQuestion")}
        </p>
      )}
      {asksChoice && renewal && (
        <>
          <p className="m-0 text-[14px] leading-[22px]" data-previous>
            {text("intake.renew.previous", {
              date: formatMomentDate(renewal.filledAt),
              answer: answerLabel(question, renewal.previous),
            })}
          </p>
          <ChoiceGroup
            name={`${question.key}-renew`}
            value={renewal.choice ?? null}
            onChange={renewal.onChoose}
            options={[
              { value: "same" as const, label: text("intake.renew.same") },
              {
                value: "changed" as const,
                label: text("intake.renew.changed"),
              },
            ]}
            labelledBy={`intake-${question.key}-label`}
          />
        </>
      )}
      {showInput && (
        <div className="flex flex-col gap-2">
          {asksChoice && (
            <p className="m-0 text-[13px] leading-5 font-medium">
              {text("intake.renew.answer")}
            </p>
          )}
          <AnswerInput
            question={question}
            answer={answer}
            onAnswer={onAnswer}
          />
        </div>
      )}
      {problem && (
        <p className="m-0 text-[13px] leading-5 text-alert-fg" role="alert">
          {text(problemKey[problem])}
        </p>
      )}
    </section>
  );
}
