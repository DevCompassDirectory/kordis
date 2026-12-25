import { useText } from "~/core/i18n/useText";
import { formatMoney } from "~/core/i18n/format";
import type { Completion, Fact, TermsFacts } from "~/modules/dossiers/completion";
import { IntakeSummary } from "~/modules/dossiers/components/IntakeSummary";

type Text = ReturnType<typeof useText>;

/** The sentences of the agreement at question 7, 8 and 9, for this person or for someone else of the role (P.11a). */
export function termsFactLines(text: Text, fact: Fact | null, facts: TermsFacts): string[] {
  const lines: string[] = [];
  if (fact === "terms_origin") {
    if (facts.termsBy) {
      lines.push(text("complete.facts.terms.by", { name: facts.termsBy }));
      lines.push(facts.adjustedBy ? text("complete.facts.terms.adjusted", { name: facts.adjustedBy }) : text("complete.facts.terms.notAdjusted"));
    } else {
      lines.push(text("complete.facts.none"));
    }
    if (facts.deviates) lines.push(text("complete.facts.terms.deviates"));
  } else if (fact === "rate_unit") {
    if (facts.rateUnit) lines.push(text(`complete.facts.rate.${facts.rateUnit}`));
  } else if (fact === "rate") {
    if (facts.rateCents !== null) lines.push(text("complete.facts.price", { price: formatMoney(facts.rateCents) }));
  }
  return lines;
}

/** All three, for a person in Ook voor de andere: how the terms came about, per what, and the price. */
export function allTermsFactLines(text: Text, facts: TermsFacts): string[] {
  return [...termsFactLines(text, "terms_origin", facts), ...termsFactLines(text, "rate_unit", facts), ...termsFactLines(text, "rate", facts)];
}

/** What Kordis knows at question 7, 8, 9, 12 and 13 (E9 3). Facts from the job; they choose no answer. */
export function CompletionFacts({ fact, completion }: { fact: Fact; completion: Completion }) {
  const text = useText();
  const { facts, personName } = completion;
  const lines = termsFactLines(text, fact, facts);
  if (fact === "intake_and_inquiries" && facts.inquiries) {
    lines.push(text("complete.facts.inquiries", { name: personName, asked: facts.inquiries.asked, declined: facts.inquiries.declined }));
  }
  const showIntake = (fact === "intake" || fact === "intake_and_inquiries") && completion.intake;
  if (lines.length === 0 && !showIntake) return null;
  return (
    <div data-facts className="flex flex-col gap-2">
      {showIntake && completion.intake && <IntakeSummary name={personName} intake={completion.intake} />}
      {lines.length > 0 && (
        <div className="rounded-md border border-border-subtle p-3 text-[13px] leading-5">
          <p className="m-0 mb-1 font-medium">{text("complete.facts.title")}</p>
          {lines.map((line) => (
            <p key={line} className="m-0 text-text-secondary">{line}</p>
          ))}
          <p className="m-0 mt-1 text-text-muted">{text("complete.facts.note")}</p>
        </div>
      )}
    </div>
  );
}
