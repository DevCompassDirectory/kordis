// The words of Terugblik that more than one block needs.
import { formatDay } from "~/core/i18n/format";
import type { TextFunction } from "~/core/i18n/useText";
import type { ReviewPart } from "~/modules/reviews/reviews";

/** The days of a job: common.period, or one day. */
export function periodText(
  text: TextFunction,
  startsOn: string,
  endsOn: string,
): string {
  return startsOn === endsOn
    ? formatDay(startsOn)
    : text("common.period", {
        from: formatDay(startsOn),
        to: formatDay(endsOn),
      });
}

export const partKeys = {
  result: {
    label: "review.part.result",
    question: "review.part.result.question",
  },
  times: { label: "review.part.times", question: "review.part.times.question" },
  contact: {
    label: "review.part.contact",
    question: "review.part.contact.question",
  },
  preparation: {
    label: "review.part.preparation",
    question: "review.part.preparation.question",
  },
  assignment: {
    label: "review.part.assignment",
    question: "review.part.assignment.question",
  },
  agreements: {
    label: "review.part.agreements",
    question: "review.part.agreements.question",
  },
  site: { label: "review.part.site", question: "review.part.site.question" },
} as const satisfies Record<ReviewPart, { label: string; question: string }>;
