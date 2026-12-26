// The answers of one intake, to read (F2 5): the one that holds, or an earlier one. A question is a whole
// sentence, so it stands above its answer, never squeezed into a narrow column beside it.
import type { IntakeRecord } from "~/modules/passport/intake";
import { answerLabel } from "~/modules/passport/intakeForm";

export function IntakeAnswers({ intake }: { intake: IntakeRecord }) {
  return (
    <dl className="m-0 flex flex-col" data-block="intake-answers">
      {intake.version.questions.map((q) => (
        <div
          key={q.key}
          className="flex flex-col gap-0.5 border-b border-border-subtle py-3 first:pt-0 last:border-b-0 last:pb-0"
        >
          <dt className="text-[13px] leading-5 text-text-secondary">
            {q.question}
          </dt>
          <dd className="m-0 text-[14px] leading-[22px] text-text-primary">
            {answerLabel(q, intake.answers[q.key])}
          </dd>
        </div>
      ))}
    </dl>
  );
}
