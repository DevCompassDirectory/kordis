import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import { Disclosure } from "~/core/ui";

/** The six questions about the price (A08 3), in their order. */
export const pricingQuestions = [1, 2, 3, 4, 5, 6] as const;

/** Each question folds open on its answer. */
export function PricingFaq({ values }: { values: Record<string, string> }) {
  const text = useText();
  return (
    <div
      data-pricing-faq=""
      className="-mt-6 flex max-w-[760px] flex-col divide-y divide-border-subtle border-y border-border-subtle"
    >
      {pricingQuestions.map((n) => (
        <div key={n} className="py-4">
          <Disclosure
            summary={
              <span className="text-[16px] leading-6">
                {text(`site.pricing.faq.${n}.question` as TextKey, values)}
              </span>
            }
          >
            <p className="m-0 mt-2 pl-5 text-[15px] leading-[24px] text-text-secondary">
              {text(`site.pricing.faq.${n}.answer` as TextKey, values)}
            </p>
          </Disclosure>
        </div>
      ))}
    </div>
  );
}
