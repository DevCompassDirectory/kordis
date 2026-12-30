import { Check } from "lucide-react";
import type { ReactNode } from "react";
import { useText } from "~/core/i18n/useText";
import { cx } from "~/core/ui";

/** A text for each period: what the card shows per maand and per jaar. The same twice when it does not change. */
export interface ByPeriod {
  month: string;
  year: string;
}

export interface PriceCardProps {
  name: string;
  title: string;
  /** For whom the card is, one line under the title. */
  who: string;
  price: ByPeriod;
  /** Under the price: without VAT, the other period, or what comes after the free dossiers. */
  notes: ByPeriod[];
  /** What is in it, one line each. The tiers have none: what is in them stands once, under the three. */
  items?: string[];
  action: ReactNode;
  /** A link under the list, as to the page of the audience (A13 2). */
  more?: ReactNode;
  yearly: boolean;
  /** The tier that fits the slider: a line in the colour of action instead of the thin one. */
  on?: boolean;
}

/**
 * Both periods stand in the same cell, on top of each other: the cell is as high as the higher one and the
 * hidden one only fades, so switching never moves the card (B.17).
 */
function Stacked({ value, yearly, className }: { value: ByPeriod; yearly: boolean; className?: string }) {
  if (value.month === value.year) return <span className={className}>{value.month}</span>;
  return (
    <span className={cx("grid", className)}>
      {(["month", "year"] as const).map((period) => {
        const shown = (period === "year") === yearly;
        return (
          <span
            key={period}
            data-shown={shown ? "" : undefined}
            aria-hidden={shown ? undefined : true}
            className={cx("[grid-area:1/1] transition-opacity duration-200", !shown && "invisible opacity-0")}
          >
            {value[period]}
          </span>
        );
      })}
    </span>
  );
}

/**
 * A card on Prijzen (A08 3) in E: white with a thin line, the title and for whom, the price, the button, and
 * what is in it. An amount carries a no-break space (formatMoney), so the price may wrap but an amount never
 * does; on a wide screen it has room for two lines, so the buttons of the three cards line up.
 */
export function PriceCard({ name, title, who, price, notes, items = [], action, more, yearly, on = false }: PriceCardProps) {
  const text = useText();
  return (
    <article
      data-price-card={name}
      data-on={on ? "" : undefined}
      className={cx(
        "flex h-full flex-col rounded-2xl bg-surface p-[clamp(1.5rem,2.4vw,2rem)] ring-inset transition-shadow duration-200",
        on ? "ring-2 ring-interactive" : "ring-1 ring-border-subtle",
      )}
    >
      <h2 className="m-0 text-[20px] leading-7 font-semibold tracking-[-0.01em]">{title}</h2>
      <p className="m-0 mt-1 text-[15px] md:min-h-[3em] leading-[1.5] text-text-secondary">{who}</p>
      <p
        data-price=""
        className="m-0 mt-6 text-[clamp(1.6rem,2.4vw,2rem)] leading-[1.15] font-semibold tracking-[-0.025em] text-balance tabular-nums md:min-h-[2.3em]"
      >
        <Stacked value={price} yearly={yearly} />
      </p>
      <div className="mt-1.5 flex min-h-[2.5rem] flex-col text-[14px] leading-5 text-text-secondary tabular-nums">
        {notes.map((note) => (
          <Stacked key={note.month} value={note} yearly={yearly} />
        ))}
      </div>
      <div className="mt-6 [&_a]:w-full">{action}</div>
      {items.length > 0 && (
        <>
          <p className="m-0 mt-7 border-t border-border-subtle pt-6 text-[13px] font-semibold text-text-primary">{text("site.pricing.contains")}</p>
          <CheckList items={items} className="mt-3.5 flex-1" />
        </>
      )}
      {more && <p className="m-0 mt-5 text-[15px] leading-[22px] font-medium">{more}</p>}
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

/** The lines with a check before each, as in a card and under the tiers. */
export function CheckList({ items, className }: { items: string[]; className?: string }) {
  return (
    <ul className={cx("m-0 flex list-none flex-col gap-2.5 p-0", className)}>
      {items.map((item) => (
        <li key={item} className="flex gap-2.5 text-[15px] leading-[22px] text-text-secondary">
          <Check aria-hidden="true" size={17} strokeWidth={2} className="mt-[3px] flex-none text-interactive" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
