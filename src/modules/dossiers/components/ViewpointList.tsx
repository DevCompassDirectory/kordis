import { formatMomentDate } from "~/core/i18n/format";
// The sentences of the agreement at 7, 8 and 9 are those of afronden (complete.facts).
import "~/core/i18n/dossiers";
import { useText } from "~/core/i18n/useText";
import { AnswerOrigin } from "~/core/patterns/questions/AnswerOrigin";
import { Card } from "~/core/ui";
import { termsFactLines } from "~/modules/dossiers/components/CompletionFacts";
import type { DossierAnswer, DossierViewpoint } from "~/modules/dossiers/dossier";

/**
 * The nine viewpoints (E8 3.4): the name, which way it points in words, and the questions with their answers
 * and where each answer comes from. No colour for a direction: green and orange are only for the outcome.
 */
export function ViewpointList({ viewpoints }: { viewpoints: DossierViewpoint[] }) {
  const text = useText();
  return (
    <section data-viewpoints className="flex flex-col gap-3">
      <h2 className="m-0 text-[17px] leading-[26px] font-medium">{text("dossier.viewpoints.title")}</h2>
      {viewpoints.map((viewpoint) => (
        <Card key={viewpoint.key}>
          <div data-viewpoint={viewpoint.key} data-direction={viewpoint.direction}>
            <p className="m-0 text-[15px] leading-[22px] font-medium">{viewpoint.name}</p>
            <p className="m-0 mt-0.5 text-[13px] leading-5 text-text-secondary">{text(`dossier.viewpoint.${viewpoint.direction}`)}</p>
            <ul className="m-0 mt-3 flex list-none flex-col gap-3 p-0">
              {viewpoint.questions.map((q) => (
                <li key={q.number} className="flex flex-col gap-1">
                  <p className="m-0 text-[12px] text-text-muted">{text("dossier.question.number", { number: q.number })}</p>
                  <p className="m-0 text-[14px] leading-[22px]">{q.question}</p>
                  <p className="m-0 text-[14px] leading-[22px] font-medium">{q.answer}</p>
                  <AnswerOrigin source={q.source} roleName={q.roleName} roleValues={q.roleValues} note={q.note} />
                  <Confirmed answer={q} />
                </li>
              ))}
            </ul>
          </div>
        </Card>
      ))}
    </section>
  );
}

/** How the answer was confirmed, and at 7, 8 and 9 the agreement that was on the screen (P.11a). */
function Confirmed({ answer }: { answer: DossierAnswer }) {
  const text = useText();
  if (!answer.confirmedHow) return null;
  const facts = answer.factsSeen ? termsFactLines(text, answer.fact, answer.factsSeen) : [];
  return (
    <div data-confirmed-how={answer.confirmedHow} className="flex flex-col gap-0.5 text-[12px] leading-[18px] text-text-muted">
      <span>
        {text(`dossier.confirmedHow.${answer.confirmedHow}`, {
          name: answer.confirmedBy ?? "",
          date: answer.confirmedAt ? formatMomentDate(answer.confirmedAt) : "",
          role: answer.roleName ?? "",
        })}
      </span>
      {facts.length > 0 && <span data-facts-seen="">{text("dossier.factsSeen", { facts: facts.join(" ") })}</span>}
    </div>
  );
}
