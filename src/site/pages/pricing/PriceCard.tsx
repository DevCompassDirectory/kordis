import { Check } from "lucide-react";
import type { ReactNode } from "react";
import { cx } from "~/core/ui";

export interface PriceCardProps {
  name: string;
  title: string;
  price: string;
  /** Under the price: without VAT, the year plan, or what comes after the free dossiers. */
  notes: string[];
  /** What is in it, one line each. */
  items: string[];
  action: ReactNode;
  /** A link under the list, as to the page of the audience (A13 2). */
  more?: ReactNode;
  /** The card of the company has a border in the brand colour. It is a mark, not advice. */
  marked?: boolean;
}

/** A card on Prijzen (A08 3): title, price, what is in it, and the button at the bottom. */
export function PriceCard({
  name,
  title,
  price,
  notes,
  items,
  action,
  more,
  marked = false,
}: PriceCardProps) {
  return (
    <article
      data-price-card={name}
      className={cx(
        "flex h-full flex-col rounded-xl border bg-surface-raised p-7",
        marked ? "border-interactive shadow-md" : "border-border-subtle",
      )}
    >
      <h2 className="m-0 text-[19px] leading-7 font-[650]">{title}</h2>
      <p
        data-price=""
        className="m-0 mt-4 text-[26px] leading-[1.2] font-[650] tracking-[-0.02em] tabular-nums"
      >
        {price}
      </p>
      {notes.length > 0 && (
        <div className="mt-1.5 flex flex-col gap-0.5 text-[14px] leading-5 text-text-secondary">
          {notes.map((note) => (
            <span key={note}>{note}</span>
          ))}
        </div>
      )}
      <ul className="m-0 mt-6 flex flex-1 list-none flex-col gap-2.5 border-t border-border-subtle p-0 pt-6">
        {items.map((item) => (
          <li key={item} className="flex gap-2.5 text-[15px] leading-[22px]">
            <Check
              aria-hidden="true"
              size={18}
              strokeWidth={2}
              className="mt-0.5 flex-none text-interactive"
            />
            <span>{item}</span>
          </li>
        ))}
      </ul>
      {more && <p className="m-0 mt-5 text-[15px] leading-[22px] font-medium">{more}</p>}
      <div className="mt-7 [&_a]:w-full">{action}</div>
    </article>
  );
}

/** The sentences of a list text as lines: "Projecten en rollen. Dossiers zonder limiet." is two. */
export function lines(text: string): string[] {
  return text
    .split(/(?<=\.)\s+/)
    .map((line) => line.trim())
    .filter(Boolean);
}
