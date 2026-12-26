// What one side said in a terugblik (J9 3, P.16): per part the choice as a word, and the note when there is one.
// Never a colour, a number, a star or an average (F1 10): the choices are words, the parts stand in their fixed
// order. Used on E12, F1 and F9, so a terugblik reads the same everywhere.
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import { DefinitionRow } from "~/core/ui";

export type ReviewSide = "hiring_org" | "worker";
export type ReviewChoice = "good" | "could_be_better" | "not_good" | "unknown";

/** The parts of a side, in the order of J9 3: the company about the work, the zzp'er about the company. */
export const reviewParts: Record<ReviewSide, readonly string[]> = {
  hiring_org: ["result", "times", "contact", "preparation"],
  worker: ["assignment", "agreements", "contact", "site"],
};

const choiceKey: Record<ReviewChoice, TextKey> = {
  good: "review.choice.good",
  could_be_better: "review.choice.couldBeBetter",
  not_good: "review.choice.notGood",
  unknown: "review.choice.unknown",
};

/** The parts as the functions give them: an object per part (review_side_out) or a list (reviews_for_profile). */
export type ReviewPartsInput =
  Record<string, string> | Array<{ part: string; choice: string }>;

export function partsRecord(
  parts: ReviewPartsInput | null | undefined,
): Record<string, string> {
  if (!parts) return {};
  if (Array.isArray(parts))
    return Object.fromEntries(parts.map((p) => [p.part, p.choice]));
  return parts;
}

export interface ReviewAnswersProps {
  /** Who gave it: the company (about the work of the zzp'er) or the zzp'er (about the company). */
  side: ReviewSide;
  parts: ReviewPartsInput;
  note?: string | null;
}

export function ReviewAnswers({ side, parts, note }: ReviewAnswersProps) {
  const text = useText();
  const chosen = partsRecord(parts);
  return (
    <dl data-review-answers={side} className="m-0">
      {reviewParts[side].flatMap((part) => {
        const choice = chosen[part];
        if (!choice || !(choice in choiceKey)) return [];
        return [
          <DefinitionRow
            key={part}
            label={text(`review.part.${part}` as TextKey)}
          >
            <span data-choice={choice}>
              {text(choiceKey[choice as ReviewChoice])}
            </span>
          </DefinitionRow>,
        ];
      })}
      {note && (
        <DefinitionRow label={text("review.comment")}>
          <span className="whitespace-pre-line">{note}</span>
        </DefinitionRow>
      )}
    </dl>
  );
}
