import type { TextKey } from "~/core/i18n/resources";
import { FaqList } from "~/site/blocks/FaqList";

/** The eight questions about the price (A08 3), in their order: who counts and going over a tier after the first. */
export const pricingQuestions = [1, 7, 8, 2, 3, 4, 5, 6] as const;

/** Each question folds open on its answer, with the same list as Veelgestelde vragen. */
export function PricingFaq({ values }: { values: Record<string, string> }) {
  return (
    <div data-pricing-faq="" className="max-w-[760px]">
      <FaqList
        name="pricing"
        values={values}
        items={pricingQuestions.map((n) => ({
          key: String(n),
          question: `site.pricing.faq.${n}.question` as TextKey,
          answer: `site.pricing.faq.${n}.answer` as TextKey,
        }))}
      />
    </div>
  );
}
