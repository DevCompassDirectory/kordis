import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import { SourceNote, type SourceRef } from "~/core/patterns";
import { Disclosure } from "~/core/ui";

export interface FaqItem {
  key: string;
  question: TextKey;
  answer: TextKey;
  source?: SourceRef;
}

/**
 * Questions that fold open on their answer, as on Veelgestelde vragen and on Prijzen. A native details
 * element, so Enter and Space work as everywhere. On Veelgestelde vragen the first of a group is open
 * (A09 3). An answer about rules has its source and the date it was checked under it (A09 8).
 * The Disclosure is flush, so the indent is only the one here: the answer starts under the question, past
 * the chevron.
 */
export function FaqList({
  name,
  items,
  values,
  firstOpen = false,
}: {
  name: string;
  items: FaqItem[];
  values?: Record<string, string>;
  firstOpen?: boolean;
}) {
  const text = useText();
  return (
    <div
      data-faq={name}
      className="flex flex-col divide-y divide-border-subtle border-y border-border-subtle"
    >
      {items.map((item, index) => (
        <div key={item.key} data-faq-item={item.key} className="py-4">
          <Disclosure
            flush
            defaultOpen={firstOpen && index === 0}
            summary={
              <span className="text-[16px] leading-6 font-medium">
                {text(item.question, values)}
              </span>
            }
          >
            <div className="mt-2 flex flex-col gap-3 pl-5">
              <p className="m-0 text-[15px] leading-[24px] text-text-secondary">
                {text(item.answer, values)}
              </p>
              {item.source && (
                <div data-faq-source="">
                  <SourceNote source={item.source} />
                </div>
              )}
            </div>
          </Disclosure>
        </div>
      ))}
    </div>
  );
}
