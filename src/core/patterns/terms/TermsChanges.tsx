import { formatMoney, formatMomentDate } from "~/core/i18n/format";
import type { TextFunction } from "~/core/i18n/useText";
import { useText } from "~/core/i18n/useText";
import type { PartyRef, TermsValues } from "~/core/patterns/types";

export interface TermsChangesProps {
  before: TermsValues;
  after: TermsValues;
  proposedBy: PartyRef;
  proposedAt: string;
  note?: string | null;
}

const surchargeKinds = ["night", "weekend", "holiday"] as const;
const mealKinds = ["breakfast", "lunch", "dinner"] as const;

/** Every point of a set as one line, by place. A point that is not filled in has no line. */
export function termsLines(
  terms: TermsValues,
  text: TextFunction,
): Map<string, { label: string; value: string }> {
  const lines = new Map<string, { label: string; value: string }>();
  if (terms.rateCents !== null) {
    const amount = formatMoney(terms.rateCents);
    const value =
      terms.rateUnit === "day" && terms.hoursPerDay !== null
        ? text("terms.summary.rate.day", {
            amount,
            hours: String(terms.hoursPerDay).replace(".", ","),
          })
        : text(`terms.summary.rate.${terms.rateUnit}`, { amount });
    lines.set("rate", { label: text("terms.rate.title"), value });
  }
  for (const kind of surchargeKinds) {
    const s = terms.surcharges[kind];
    const label = text(`terms.surcharge.${kind}`);
    if (s.kind === "percent")
      lines.set(`surcharge.${kind}`, {
        label,
        value: text("terms.summary.surcharge.value.percent", { pct: s.pct }),
      });
    if (s.kind === "amount") {
      lines.set(`surcharge.${kind}`, {
        label,
        value: text(`terms.summary.surcharge.value.amount.${s.unit}`, {
          amount: formatMoney(s.cents),
        }),
      });
    }
  }
  if (terms.travelTimeOwnMinutes !== null && terms.travelTimePaidPct !== null) {
    lines.set("travelTime", {
      label: text("terms.travelTime.title"),
      value: text("terms.summary.travelTime", {
        minutes: terms.travelTimeOwnMinutes,
        pct: terms.travelTimePaidPct,
      }),
    });
  }
  if (terms.travelCost.kind === "per_km") {
    lines.set("travelCost", {
      label: text("terms.travelCost.title"),
      value: text("terms.summary.travelCost.perKm", {
        amount: formatMoney(terms.travelCost.centsPerKm),
      }),
    });
  }
  if (terms.travelCost.kind === "actual")
    lines.set("travelCost", {
      label: text("terms.travelCost.title"),
      value: text("terms.travelCost.actual"),
    });
  if (terms.lodging !== "none")
    lines.set("lodging", {
      label: text("terms.summary.lodging"),
      value: text(`terms.lodging.${terms.lodging}`),
    });
  const meals = mealKinds
    .filter((meal) => terms.meals[meal])
    .map((meal) => text(`terms.meals.${meal}`));
  if (meals.length > 0)
    lines.set("meals", {
      label: text("terms.meals.title"),
      value: meals.join(", "),
    });
  if (terms.paymentTermDays !== null)
    lines.set("payment", {
      label: text("terms.payment.title"),
      value: text("terms.summary.payment", { days: terms.paymentTermDays }),
    });
  if (terms.cancellation.trim() !== "")
    lines.set("cancellation", {
      label: text("terms.cancellation.title"),
      value: terms.cancellation.trim(),
    });
  if (terms.note.trim() !== "")
    lines.set("note", {
      label: text("terms.note.title"),
      value: terms.note.trim(),
    });
  return lines;
}

const order = [
  "rate",
  "surcharge.night",
  "surcharge.weekend",
  "surcharge.holiday",
  "travelTime",
  "travelCost",
  "lodging",
  "meals",
  "payment",
  "cancellation",
  "note",
];

/**
 * What a proposal changes against what lay on the table (COMPONENTS 4.6): only the points that differ,
 * the old and the new side by side. Both sides see the same block; who may not see prices does not get it.
 */
export function TermsChanges({
  before,
  after,
  proposedBy,
  proposedAt,
  note,
}: TermsChangesProps) {
  const text = useText();
  const was = termsLines(before, text);
  const becomes = termsLines(after, text);
  const changed = order.filter(
    (key) => was.get(key)?.value !== becomes.get(key)?.value,
  );
  const empty = text("terms.changes.empty");

  return (
    <section data-terms-changes="" className="flex flex-col gap-3">
      <div>
        <h3 className="m-0 text-[15px] leading-[22px] font-medium">
          {text("terms.changes.title")}
        </h3>
        <p className="m-0 text-[13px] leading-5 text-text-muted">
          {text("terms.changes.by", {
            name: proposedBy.name,
            date: formatMomentDate(proposedAt),
          })}
        </p>
      </div>
      {changed.length === 0 ? (
        <p className="m-0 text-[14px] text-text-secondary">
          {text("terms.changes.none")}
        </p>
      ) : (
        <table className="w-full border-collapse text-left text-[14px] leading-[21px]">
          <thead>
            <tr className="text-[13px] text-text-muted">
              <td className="w-[34%] py-1.5 pr-3" />
              <th scope="col" className="py-1.5 pr-3 font-normal">
                {text("terms.changes.was")}
              </th>
              <th scope="col" className="py-1.5 font-normal">
                {text("terms.changes.becomes")}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle border-y border-border-subtle">
            {changed.map((key) => (
              <tr key={key} data-change={key}>
                <th
                  scope="row"
                  className="py-2.5 pr-3 align-top font-normal text-text-muted"
                >
                  {(becomes.get(key) ?? was.get(key))!.label}
                </th>
                <td className="py-2.5 pr-3 align-top text-text-secondary tabular-nums line-through decoration-text-muted/60">
                  {was.get(key)?.value ?? empty}
                </td>
                <td className="py-2.5 align-top font-medium tabular-nums">
                  {becomes.get(key)?.value ?? empty}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {note && (
        <p className="m-0 whitespace-pre-line text-[14px] leading-[21px] text-text-secondary">
          {note}
        </p>
      )}
    </section>
  );
}
