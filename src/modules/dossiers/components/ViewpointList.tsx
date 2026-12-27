import { formatMomentDate } from "~/core/i18n/format";
// The sentences of the agreement at 7, 8 and 9 are those of afronden (complete.facts).
import "~/core/i18n/dossiers";
import { useText } from "~/core/i18n/useText";
import { AnswerOrigin } from "~/core/patterns/questions/AnswerOrigin";
import { AccordionCount, AccordionItem, Card } from "~/core/ui";
import { termsFactLines } from "~/modules/dossiers/components/CompletionFacts";
import type {
  DossierAnswer,
  DossierViewpoint,
} from "~/modules/dossiers/dossier";

/**
 * The nine viewpoints (E8 3.4, ARCHITECTUUR 3.102): one card, each viewpoint a row that folds open. Closed it
 * says the name and which way it points, in words; open it shows the questions with their answers and where
 * each answer comes from. Only what points towards employment stands open. No colour for a direction: green
 * and orange are only for the outcome.
 */
export function ViewpointList({
  viewpoints,
}: {
  viewpoints: DossierViewpoint[];
}) {
  const text = useText();
  return (
    <div data-viewpoints="">
      <Card title={text("dossier.viewpoints.title")} count={viewpoints.length} as="h2" region flush>
        <ul className="m-0 list-none p-0">
          {viewpoints.map((viewpoint) => (
            <AccordionItem
              key={viewpoint.key}
              // A name of a viewpoint is long: it wraps instead of being cut off (rule 11).
              title={
                <span className="whitespace-normal">{viewpoint.name}</span>
              }
              meta={text(`dossier.viewpoint.${viewpoint.direction}`)}
              aside={
                <AccordionCount>
                  {text("dossier.viewpoint.questions", {
                    count: viewpoint.questions.length,
                  })}
                </AccordionCount>
              }
              defaultOpen={viewpoint.direction === "employment"}
              flush
            >
              <ul
                data-viewpoint={viewpoint.key}
                data-direction={viewpoint.direction}
                className="m-0 list-none divide-y divide-border-subtle p-0"
              >
                {viewpoint.questions.map((q) => (
                  <li
                    key={q.number}
                    className="flex flex-col gap-1 px-4 py-3.5 sm:pl-10"
                  >
                    <p className="m-0 text-[12px] leading-[18px] text-text-muted">
                      {text("dossier.question.number", { number: q.number })}
                    </p>
                    <p className="m-0 text-[14px] leading-[22px]">
                      {q.question}
                    </p>
                    <p className="m-0 text-[14px] leading-[22px] font-medium">
                      {q.answer}
                    </p>
                    <div className="mt-1 flex flex-col gap-0.5">
                      <AnswerOrigin
                        source={q.source}
                        roleName={q.roleName}
                        roleValues={q.roleValues}
                        note={q.note}
                      />
                      <Confirmed answer={q} />
                    </div>
                  </li>
                ))}
              </ul>
            </AccordionItem>
          ))}
        </ul>
      </Card>
    </div>
  );
}

/** How the answer was confirmed, and at 7, 8 and 9 the agreement that was on the screen (P.11a). */
function Confirmed({ answer }: { answer: DossierAnswer }) {
  const text = useText();
  if (!answer.confirmedHow) return null;
  const facts = answer.factsSeen
    ? termsFactLines(text, answer.fact, answer.factsSeen)
    : [];
  return (
    <div
      data-confirmed-how={answer.confirmedHow}
      className="flex flex-col gap-0.5 text-[12px] leading-[18px] text-text-muted"
    >
      <span>
        {text(`dossier.confirmedHow.${answer.confirmedHow}`, {
          name: answer.confirmedBy ?? "",
          date: answer.confirmedAt ? formatMomentDate(answer.confirmedAt) : "",
          role: answer.roleName ?? "",
        })}
      </span>
      {facts.length > 0 && (
        <span data-facts-seen="">
          {text("dossier.factsSeen", { facts: facts.join(" ") })}
        </span>
      )}
    </div>
  );
}
