// One terugblik as it was sent (J9 3, 5): who sent it when, per part the choice in words, and the note. Under it, in
// the footer of the card, whether the other side can read it. No colour, no number, no total (J9 8).
import type { ReactNode } from "react";
import { formatMomentDate } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { ReviewAnswers } from "~/core/patterns";
import { Card, DefinitionRow } from "~/core/ui";
import type { ReviewSide, ReviewSideOut } from "~/modules/reviews/reviews";

export function ReviewGiven({
  title,
  side,
  given,
  footer,
  testId,
}: {
  title: string;
  /** The side that gave it: its parts. */
  side: ReviewSide;
  given: ReviewSideOut;
  footer?: ReactNode;
  testId: string;
}) {
  const text = useText();
  return (
    <div data-review-given={testId}>
      <Card as="h2" title={title} footer={footer}>
        <div className="flex flex-col gap-2">
          {given.submittedBy && (
            <p className="m-0 text-[13px] leading-5 text-text-secondary">
              {text("review.by", {
                name: given.submittedBy,
                date: formatMomentDate(given.submittedAt),
              })}
            </p>
          )}
          {/* The same block as on E12, F1 and F9, so a terugblik reads the same everywhere. */}
          <ReviewAnswers
            side={side}
            parts={given.parts as Record<string, string>}
            note={given.note}
          />
          {!given.note && (
            <dl className="m-0">
              <DefinitionRow label={text("review.comment")}>
                <span className="text-text-muted">
                  {text("review.comment.none")}
                </span>
              </DefinitionRow>
            </dl>
          )}
        </div>
      </Card>
    </div>
  );
}

/** A card for the other side when there is nothing to show: not readable yet, or he gave nothing. */
export function TheirsLine({ title, line }: { title: string; line: string }) {
  return (
    <div data-review-given="theirs">
      <Card as="h2" title={title}>
        <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
          {line}
        </p>
      </Card>
    </div>
  );
}
