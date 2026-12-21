// The answers of one intake, to read (F2 5): the one that holds, or an earlier one.
import { DefinitionRow } from "~/core/ui";
import type { IntakeRecord } from "~/modules/passport/intake";
import { answerLabel } from "~/modules/passport/intakeForm";

export function IntakeAnswers({ intake }: { intake: IntakeRecord }) {
  return (
    <dl className="m-0 flex flex-col" data-block="intake-answers">
      {intake.version.questions.map((q) => (
        <DefinitionRow key={q.key} label={q.question}>
          {answerLabel(q, intake.answers[q.key])}
        </DefinitionRow>
      ))}
    </dl>
  );
}
