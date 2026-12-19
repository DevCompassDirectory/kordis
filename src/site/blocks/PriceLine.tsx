import { formatMoney } from "~/core/i18n/format";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";

export interface PriceLineProps {
  labelKey: TextKey;
  /** In cents. Null for what is not for sale: then there is no line at all (COMPONENTS 7.2). */
  amountCents: number | null;
  per?: "month" | "year";
  note?: string;
}

export function PriceLine({ labelKey, amountCents, per, note }: PriceLineProps) {
  const text = useText();
  if (amountCents === null) return null;
  return (
    <div data-price="" className="flex flex-col gap-1">
      <span className="text-[14px] leading-5 font-medium text-text-secondary">{text(labelKey)}</span>
      <span className="text-[28px] leading-[1.2] font-[650] tracking-[-0.02em] tabular-nums">
        {formatMoney(amountCents)}
        {per && <span className="ml-1.5 text-[15px] font-normal tracking-normal text-text-secondary">{text(per === "month" ? "site.price.perMonth" : "site.price.perYear")}</span>}
      </span>
      {note && <span className="text-[13px] leading-5 text-text-muted">{note}</span>}
    </div>
  );
}
