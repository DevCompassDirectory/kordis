import { useEffect, useId, useState } from "react";
import { useLocation } from "react-router";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import { SourceNote, type SourceRef } from "~/core/patterns";
import { cx, focusRing } from "~/core/ui";

export interface FaqItem {
  key: string;
  question: TextKey;
  answer: TextKey;
  source?: SourceRef;
}

/** The anchor of one question, as `#vraag-dossier-1`: a link from elsewhere, such as Contact, lands on it and opens it. */
export function faqItemId(key: string): string {
  return `vraag-${key.replace(/\./g, "-")}`;
}

/**
 * Questions that fold open on their answer, as on Veelgestelde vragen and on Prijzen (OMBOUWPLAN B.18): an
 * accordion with lines between the questions and a plus that turns into a cross. Each question is a button
 * with aria-expanded and aria-controls, so a screen reader hears whether it is open; Enter and Space work as
 * on every button. On Veelgestelde vragen the first of a group is open (A09 3). An answer about rules has its
 * source and the date it was checked under it (A09 8). A closed answer stays in the page, hidden, so the
 * structured data and a search in the page still find it.
 */
export function FaqList({
  name,
  items,
  values,
  firstOpen = false,
  openAll = false,
}: {
  name: string;
  items: FaqItem[];
  values?: Record<string, string>;
  firstOpen?: boolean;
  /** Every answer starts open, as for the questions found by a search; the caller gives a new key per search. */
  openAll?: boolean;
}) {
  const text = useText();
  const id = useId();
  const [open, setOpen] = useState<ReadonlySet<string>>(() => new Set(openAll ? items.map((item) => item.key) : firstOpen && items[0] ? [items[0].key] : []));
  const toggle = (key: string) =>
    setOpen((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  // A link to one question (#vraag-...) opens it and brings it into view, also when the hash changes on the
  // page. The open set follows a new hash during render, as React advises, and the scroll waits for the frame.
  const { hash } = useLocation();
  const linked = items.find((candidate) => `#${faqItemId(candidate.key)}` === hash);
  const [seenHash, setSeenHash] = useState<string | null>(null);
  if (hash !== seenHash) {
    setSeenHash(hash);
    if (linked && !open.has(linked.key)) setOpen(new Set([...open, linked.key]));
  }
  // On the key, not the item: the list is new on every render, and the page should scroll once per link.
  const linkedKey = linked?.key;
  useEffect(() => {
    if (!linkedKey) return;
    const frame = requestAnimationFrame(() => document.getElementById(faqItemId(linkedKey))?.scrollIntoView({ block: "start" }));
    return () => cancelAnimationFrame(frame);
  }, [linkedKey]);

  return (
    <div data-faq={name} className="flex flex-col divide-y divide-border-subtle border-y border-border-subtle">
      {items.map((item, index) => {
        const isOpen = open.has(item.key);
        const panel = `${id}-${index}`;
        return (
          <div key={item.key} id={faqItemId(item.key)} data-faq-item={item.key} data-open={isOpen ? "" : undefined} className="scroll-mt-8">
            <h3 className="m-0">
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panel}
                onClick={() => toggle(item.key)}
                className={cx(
                  "flex w-full cursor-pointer items-start justify-between gap-6 rounded-sm border-0 bg-transparent py-5 text-left text-[16.5px] leading-[26px] font-medium text-text-primary",
                  focusRing,
                )}
              >
                <span>{text(item.question, values)}</span>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  className={cx(
                    "mt-[5px] size-4 flex-none text-text-muted transition-transform duration-200 ease-out motion-reduce:transition-none",
                    isOpen && "rotate-45 text-text-primary",
                  )}
                >
                  <path d="M8 2.5v11M2.5 8h11" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
              </button>
            </h3>
            <div id={panel} data-faq-answer="" hidden={!isOpen} className="pb-6">
              <div className="flex max-w-[62ch] flex-col gap-3">
                <p className="m-0 text-[15.5px] leading-[25px] text-text-secondary">{text(item.answer, values)}</p>
                {item.source && (
                  <div data-faq-source="">
                    <SourceNote source={item.source} />
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
