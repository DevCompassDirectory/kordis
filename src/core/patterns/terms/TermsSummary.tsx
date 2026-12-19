import type { ReactNode } from "react";
import { formatDay, formatMoney } from "~/core/i18n/format";
import type { TextFunction } from "~/core/i18n/useText";
import { useText } from "~/core/i18n/useText";
import type { TermsValues } from "~/core/patterns/types";

export interface TermsSummaryProps {
  terms: TermsValues;
  origin?: { kind: "standing_agreement"; name: string; signedAt: string } | { kind: "job" };
  deviatesFromStanding?: boolean;
  /** A fee for mediating cannot be hidden: when it is in the job, it is here. */
  referral?: { orgName: string; feeCents: number; unit: "hour" | "day" | "fixed" | "percent"; payer: "hiring_org" | "worker" };
  /** Headline: only price, unit and surcharges. */
  density?: "full" | "headline";
}

const surchargeKinds = ["night", "weekend", "holiday"] as const;
const mealKinds = ["breakfast", "lunch", "dinner"] as const;

function rateLine(terms: TermsValues, text: TextFunction): string | null {
  if (terms.rateCents === null) return null;
  const amount = formatMoney(terms.rateCents);
  if (terms.rateUnit === "day") return text("terms.summary.rate.day", { amount, hours: terms.hoursPerDay ?? "" });
  return text(`terms.summary.rate.${terms.rateUnit}`, { amount });
}

function surchargeLines(terms: TermsValues, text: TextFunction): string[] {
  return surchargeKinds.flatMap((kind) => {
    const surcharge = terms.surcharges[kind];
    const name = text(`terms.surcharge.${kind}`);
    if (surcharge.kind === "percent") return [text("terms.summary.surcharge.percent", { kind: name, pct: surcharge.pct })];
    if (surcharge.kind === "amount") {
      return [text(`terms.summary.surcharge.amount.${surcharge.unit}`, { kind: name, amount: formatMoney(surcharge.cents) })];
    }
    return [];
  });
}

/**
 * The terms as both sides read them (COMPONENTS 4.6). There is no prop for who is looking, and no
 * masked amount: who may not see prices does not get this block. The notice for the legal limit
 * comes with step 1.x.
 */
export function TermsSummary({ terms, origin, deviatesFromStanding = false, referral, density = "full" }: TermsSummaryProps) {
  const text = useText();
  const lines: ReactNode[] = [];
  const rate = rateLine(terms, text);
  if (rate) lines.push(rate);
  lines.push(...surchargeLines(terms, text));

  if (density === "full") {
    if (terms.travelTimeOwnMinutes !== null && terms.travelTimePaidPct !== null) {
      lines.push(text("terms.summary.travelTime", { minutes: terms.travelTimeOwnMinutes, pct: terms.travelTimePaidPct }));
    }
    if (terms.travelCost.kind === "per_km") {
      lines.push(text("terms.summary.travelCost.perKm", { amount: formatMoney(terms.travelCost.centsPerKm) }));
    }
    if (terms.travelCost.kind === "actual") lines.push(text("terms.summary.travelCost.actual"));
    if (terms.lodging !== "none") lines.push(text("terms.summary.lodging", { kind: text(`terms.lodging.${terms.lodging}`) }));
    const meals = mealKinds.filter((meal) => terms.meals[meal]).map((meal) => text(`terms.meals.${meal}`));
    if (meals.length > 0) lines.push(text("terms.summary.meals", { list: meals.join(", ") }));
    if (terms.paymentTermDays !== null) lines.push(text("terms.summary.payment", { days: terms.paymentTermDays }));
  }

  const blocks = density === "full" ? ([
    ["terms.cancellation.title", terms.cancellation],
    ["terms.note.title", terms.note],
  ] as const).filter(([, value]) => value.trim() !== "") : [];

  return (
    <section data-terms-summary={density} className="flex flex-col gap-3">
      {density === "full" && <h3 className="m-0 text-[15px] leading-[22px] font-medium">{text("terms.summary.title")}</h3>}
      <ul className="m-0 flex list-none flex-col gap-1 p-0 text-[14px] leading-[22px] tabular-nums">
        {lines.map((line, index) => (
          <li key={index}>{line}</li>
        ))}
      </ul>
      {blocks.map(([title, value]) => (
        <div key={title}>
          <h4 className="m-0 text-[13px] leading-5 font-medium">{text(title)}</h4>
          <p className="m-0 text-[14px] leading-[22px] whitespace-pre-line text-text-secondary">{value}</p>
        </div>
      ))}
      {density === "full" && referral && (
        <p className="m-0 text-[13px] leading-5 text-text-secondary">
          {text("terms.summary.referral", {
            orgName: referral.orgName,
            amount:
              referral.unit === "percent"
                ? text("terms.summary.referral.unit.percent", { pct: referral.feeCents })
                : referral.unit === "fixed"
                  ? formatMoney(referral.feeCents)
                  : `${formatMoney(referral.feeCents)} ${text(`terms.rate.unit.${referral.unit}`)}`,
            payer: text(`terms.summary.referral.payer.${referral.payer}`),
          })}
        </p>
      )}
      {density === "full" && origin?.kind === "standing_agreement" && (
        <p className="m-0 text-[13px] leading-5 text-text-muted">
          {text("terms.summary.origin.standing", { name: origin.name, date: formatDay(origin.signedAt) })}
        </p>
      )}
      {density === "full" && deviatesFromStanding && (
        <p className="m-0 text-[13px] leading-5 text-text-muted">{text("terms.summary.origin.deviates")}</p>
      )}
    </section>
  );
}
