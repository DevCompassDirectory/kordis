import type { ReactNode } from "react";
import { formatMoney } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { SourceNote } from "~/core/patterns/evidence/SourceNote";
import type { PresumptionInput, TermsValues } from "~/core/patterns/types";
import { InlineNotice } from "~/core/ui";

export interface PresumptionNoticeProps {
  terms: Pick<TermsValues, "rateCents" | "rateUnit" | "hoursPerDay">;
  input: PresumptionInput;
  /** The link to the article on the presumption. A pattern does not know the articles, so the page gives it. */
  more?: ReactNode;
}

/** The price per hour the limit is compared with: a day price divided by its hours. Null when there is nothing to compare. */
export function hourlyCents(
  terms: PresumptionNoticeProps["terms"],
): number | null {
  if (terms.rateCents === null) return null;
  if (terms.rateUnit === "hour") return terms.rateCents;
  if (
    terms.rateUnit === "day" &&
    terms.hoursPerDay !== null &&
    terms.hoursPerDay > 0
  )
    return terms.rateCents / terms.hoursPerDay;
  return null;
}

/**
 * The notice at the price (COMPONENTS 4.7). It describes and never blocks: on or below the limit, what
 * that means, and that both sides decide. Nothing without an amount in the database, nothing for a fixed
 * price. Neutral, never orange or red. The amount is a prop with its source, never a number in this file.
 */
export function PresumptionNotice({
  terms,
  input,
  more,
}: PresumptionNoticeProps) {
  const text = useText();
  const hourly = hourlyCents(terms);
  if (
    input.threshold === null ||
    hourly === null ||
    hourly > input.threshold.cents
  )
    return null;
  const threshold = formatMoney(input.threshold.cents);
  const body =
    terms.rateUnit === "day"
      ? text("terms.presumption.body.day", {
          hourly: formatMoney(Math.round(hourly)),
          amount: formatMoney(terms.rateCents!),
          hours: String(terms.hoursPerDay).replace(".", ","),
          threshold,
        })
      : text("terms.presumption.body.hour", { threshold });
  return (
    <div data-presumption="">
      <InlineNotice
        title={text("terms.presumption.title")}
        body={
          <span className="flex flex-col gap-2">
            <span>{body}</span>
            <span>{text("terms.presumption.excluded")}</span>
            <SourceNote source={input.threshold.source} />
            {more}
          </span>
        }
      />
    </div>
  );
}
