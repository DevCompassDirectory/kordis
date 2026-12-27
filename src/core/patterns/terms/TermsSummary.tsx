import type { ReactNode } from "react";
import { formatMoney, formatMomentDate } from "~/core/i18n/format";
import type { TextFunction } from "~/core/i18n/useText";
import { useText } from "~/core/i18n/useText";
import type { TermsValues } from "~/core/patterns/types";

export interface TermsSummaryProps {
  terms: TermsValues;
  /** signedAt: the moment it was signed, with a time zone, as the database gives it. */
  origin?:
    | { kind: "standing_agreement"; name: string; signedAt: string }
    | { kind: "job" };
  deviatesFromStanding?: boolean;
  /** A fee for mediating cannot be hidden: when it is in the job, it is here. */
  referral?: {
    orgName: string;
    feeCents: number;
    unit: "hour" | "day" | "fixed" | "percent";
    payer: "hiring_org" | "worker";
  };
  /** Headline: only price, unit and surcharges. Line: the same on one line, between dots, as under Kan (J2 3). */
  density?: "full" | "headline" | "line";
  /**
   * Shows the title De afspraken above the full view. Leave it out (false) when the card, the panel or the
   * accordion around it already says it. Default: true.
   */
  heading?: boolean;
}

const surchargeKinds = ["night", "weekend", "holiday"] as const;
const mealKinds = ["breakfast", "lunch", "dinner"] as const;

function rateLine(terms: TermsValues, text: TextFunction): string | null {
  if (terms.rateCents === null) return null;
  const amount = formatMoney(terms.rateCents);
  // While the hours of a day are not filled in yet, as in the preview of the form, the line says per dag.
  if (terms.rateUnit === "day" && terms.hoursPerDay === null)
    return `${amount} ${text("terms.rate.unit.day")}`;
  if (terms.rateUnit === "day")
    return text("terms.summary.rate.day", {
      amount,
      hours: String(terms.hoursPerDay).replace(".", ","),
    });
  return text(`terms.summary.rate.${terms.rateUnit}`, { amount });
}

function surchargeLines(terms: TermsValues, text: TextFunction): string[] {
  return surchargeKinds.flatMap((kind) => {
    const surcharge = terms.surcharges[kind];
    const name = text(`terms.surcharge.${kind}`);
    if (surcharge.kind === "percent")
      return [
        text("terms.summary.surcharge.percent", {
          kind: name,
          pct: surcharge.pct,
        }),
      ];
    if (surcharge.kind === "amount") {
      return [
        text(`terms.summary.surcharge.amount.${surcharge.unit}`, {
          kind: name,
          amount: formatMoney(surcharge.cents),
        }),
      ];
    }
    return [];
  });
}

type Row = { label: string; value: ReactNode };

/** The rows of the full view: a label on the left, the value on the right. */
function detailRows(terms: TermsValues, text: TextFunction): Row[] {
  const rows: Row[] = [];
  for (const kind of surchargeKinds) {
    const surcharge = terms.surcharges[kind];
    const label = text(`terms.surcharge.${kind}`);
    if (surcharge.kind === "percent")
      rows.push({
        label,
        value: text("terms.summary.surcharge.value.percent", {
          pct: surcharge.pct,
        }),
      });
    if (surcharge.kind === "amount") {
      rows.push({
        label,
        value: text(`terms.summary.surcharge.value.amount.${surcharge.unit}`, {
          amount: formatMoney(surcharge.cents),
        }),
      });
    }
  }
  if (terms.travelTimeOwnMinutes !== null && terms.travelTimePaidPct !== null) {
    rows.push({
      label: text("terms.travelTime.title"),
      value: text("terms.summary.travelTime", {
        minutes: terms.travelTimeOwnMinutes,
        pct: terms.travelTimePaidPct,
      }),
    });
  }
  if (terms.travelCost.kind === "per_km") {
    rows.push({
      label: text("terms.travelCost.title"),
      value: text("terms.summary.travelCost.perKm", {
        amount: formatMoney(terms.travelCost.centsPerKm),
      }),
    });
  }
  if (terms.travelCost.kind === "actual")
    rows.push({
      label: text("terms.travelCost.title"),
      value: text("terms.travelCost.actual"),
    });
  if (terms.lodging !== "none")
    rows.push({
      label: text("terms.summary.lodging"),
      value: text(`terms.lodging.${terms.lodging}`),
    });
  const meals = mealKinds
    .filter((meal) => terms.meals[meal])
    .map((meal) => text(`terms.meals.${meal}`));
  if (meals.length > 0)
    rows.push({ label: text("terms.meals.title"), value: meals.join(", ") });
  if (terms.paymentTermDays !== null)
    rows.push({
      label: text("terms.payment.title"),
      value: text("terms.summary.payment", { days: terms.paymentTermDays }),
    });
  for (const [title, value] of [
    ["terms.cancellation.title", terms.cancellation],
    ["terms.note.title", terms.note],
  ] as const) {
    if (value.trim() !== "")
      rows.push({
        label: text(title),
        value: <span className="whitespace-pre-line">{value}</span>,
      });
  }
  return rows;
}

/** The price, large, with its unit and that it is without btw (COMPONENTS 4.5). */
function Price({ terms }: { terms: TermsValues }) {
  const text = useText();
  if (terms.rateCents === null) return null;
  const unit =
    terms.rateUnit === "day"
      ? terms.hoursPerDay === null
        ? text("terms.rate.unit.day")
        : text("terms.summary.price.unit.day", {
            hours: String(terms.hoursPerDay).replace(".", ","),
          })
      : text(`terms.summary.price.unit.${terms.rateUnit}`);
  return (
    <div data-terms-price="">
      <p className="m-0 text-[13px] leading-5 text-text-muted">
        {text("terms.rate.title")}
      </p>
      <p className="m-0 mt-0.5 flex flex-wrap items-baseline gap-x-2 tabular-nums">
        <span className="text-[24px] leading-8 font-[650] tracking-[-0.01em]">
          {formatMoney(terms.rateCents)}
        </span>
        <span className="text-[14px] text-text-secondary">{unit}</span>
      </p>
      <p className="m-0 text-[13px] leading-5 text-text-muted">
        {text("terms.summary.price.vat")}
      </p>
    </div>
  );
}

/**
 * The terms as both sides read them (COMPONENTS 4.6). There is no prop for who is looking, and no
 * masked amount: who may not see prices does not get this block. The notice for the legal limit
 * comes with step 1.x. In full: the price large on top, then the rest as rows with a label. The
 * headline is the price and the surcharges in one short list. The rows have a line between them and one
 * above, none below: the last row ends on the padding of the card around it.
 */
export function TermsSummary({
  terms,
  origin,
  deviatesFromStanding = false,
  referral,
  density = "full",
  heading = true,
}: TermsSummaryProps) {
  const text = useText();

  if (density === "headline" || density === "line") {
    const lines = [
      rateLine(terms, text),
      ...surchargeLines(terms, text),
    ].filter((line): line is string => line !== null);
    if (density === "line") return <span data-terms-summary="line" className="tabular-nums">{lines.join(" · ")}</span>;
    return (
      <section data-terms-summary="headline" className="flex flex-col gap-3">
        <ul className="m-0 flex list-none flex-col gap-1 p-0 text-[14px] leading-[22px] tabular-nums">
          {lines.map((line, index) => (
            <li key={index}>{line}</li>
          ))}
        </ul>
      </section>
    );
  }

  const rows = detailRows(terms, text);
  return (
    <section data-terms-summary="full" className="flex flex-col gap-4">
      {heading && (
        <h3 className="m-0 text-[14px] leading-5 font-semibold">
          {text("terms.summary.title")}
        </h3>
      )}
      <Price terms={terms} />
      {rows.length > 0 && (
        <dl className="m-0 divide-y divide-border-subtle border-t border-border-subtle text-[14px] leading-[21px]">
          {rows.map((row, index) => (
            <div
              key={index}
              className="grid grid-cols-[minmax(88px,34%)_1fr] gap-3 py-2.5"
            >
              <dt className="text-text-muted">{row.label}</dt>
              <dd className="m-0 tabular-nums">{row.value}</dd>
            </div>
          ))}
        </dl>
      )}
      {referral && (
        <p className="m-0 text-[13px] leading-5 text-text-secondary">
          {text("terms.summary.referral", {
            orgName: referral.orgName,
            amount:
              referral.unit === "percent"
                ? text("terms.summary.referral.unit.percent", {
                    pct: referral.feeCents,
                  })
                : referral.unit === "fixed"
                  ? formatMoney(referral.feeCents)
                  : `${formatMoney(referral.feeCents)} ${text(`terms.rate.unit.${referral.unit}`)}`,
            payer: text(`terms.summary.referral.payer.${referral.payer}`),
          })}
        </p>
      )}
      {origin?.kind === "standing_agreement" && (
        <p className="m-0 text-[13px] leading-5 text-text-muted">
          {text("terms.summary.origin.standing", {
            name: origin.name,
            date: formatMomentDate(origin.signedAt),
          })}
        </p>
      )}
      {deviatesFromStanding && (
        <p className="m-0 text-[13px] leading-5 text-text-muted">
          {text("terms.summary.origin.deviates")}
        </p>
      )}
    </section>
  );
}
