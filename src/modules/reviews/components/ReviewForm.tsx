// The fixed parts and the note of a terugblik (J9 3). Per part the question and a choice in words: Goed, Kon beter,
// Niet goed, Weet ik niet. No colour, no stars, no number (J9 8). Each part asks a choice; the page says which one
// is missing once Versturen was tried.
import { useText } from "~/core/i18n/useText";
import { Card, ChoiceGroup, Field, Textarea } from "~/core/ui";
import { partKeys } from "~/modules/reviews/components/words";
import {
  type Answers,
  choiceKeys,
  choices,
  noteMax,
  partsOf,
  type ReviewChoice,
  type ReviewPart,
  type ReviewSide,
} from "~/modules/reviews/reviews";

export interface ReviewFormProps {
  side: ReviewSide;
  otherName: string;
  answers: Answers;
  onAnswer: (part: ReviewPart, choice: ReviewChoice) => void;
  note: string;
  onNote: (note: string) => void;
  /** The parts without a choice, shown after Versturen was tried. */
  missing: ReviewPart[];
}

export function ReviewForm({
  side,
  otherName,
  answers,
  onAnswer,
  note,
  onNote,
  missing,
}: ReviewFormProps) {
  const text = useText();
  const name = otherName;
  return (
    <div className="flex flex-col gap-4">
      <Card
        as="h2"
        title={text(
          side === "hiring_org" ? "review.parts.worker" : "review.parts.org",
          { name },
        )}
        flush
      >
        <div className="flex flex-col divide-y divide-border-subtle">
          {partsOf(side).map((part) => (
            <PartChoice
              key={part}
              part={part}
              name={name}
              value={answers[part] ?? null}
              onChange={(choice) => onAnswer(part, choice)}
              missing={missing.includes(part)}
            />
          ))}
        </div>
      </Card>
      <Card as="h2" title={text("review.comment")}>
        <Field
          label={text("review.comment")}
          hideLabel
          hint={text("review.comment.hint")}
          error={
            note.length > noteMax ? text("review.comment.error") : undefined
          }
        >
          <Textarea
            name="review-note"
            value={note}
            onChange={onNote}
            rows={4}
          />
        </Field>
      </Card>
    </div>
  );
}

function PartChoice({
  part,
  name,
  value,
  onChange,
  missing,
}: {
  part: ReviewPart;
  name: string;
  value: ReviewChoice | null;
  onChange: (choice: ReviewChoice) => void;
  missing: boolean;
}) {
  const text = useText();
  const keys = partKeys[part];
  const label = text(keys.label);
  const question = text(keys.question, { name });
  return (
    <div data-review-part={part} className="flex flex-col gap-2 px-4 py-4">
      {/* The visible heading and question; the Field below carries them for a screen reader. */}
      <div aria-hidden="true" className="flex flex-col">
        <span className="text-[14px] leading-5 font-semibold">{label}</span>
        <span className="text-[13px] leading-5 text-text-secondary">
          {question}
        </span>
      </div>
      <Field
        label={`${label}. ${question}`}
        hideLabel
        error={missing ? text("review.part.error") : undefined}
      >
        {/* On a phone the four choices stand two by two, so none ends up alone on a second line. */}
        <div className="flex max-sm:[&>[role=radiogroup]]:grid max-sm:[&>[role=radiogroup]]:w-full max-sm:[&>[role=radiogroup]]:grid-cols-2">
          <ChoiceGroup<ReviewChoice>
            name={`review-${part}`}
            layout="row"
            value={value}
            onChange={onChange}
            options={choices.map((choice) => ({
              value: choice,
              label: text(choiceKeys[choice]),
            }))}
          />
        </div>
      </Field>
    </div>
  );
}
