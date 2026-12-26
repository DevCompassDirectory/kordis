import type { ReactNode } from "react";
import { useText } from "~/core/i18n/useText";
import { Card, ChoiceGroup, Disclosure, Field, Textarea } from "~/core/ui";
import { SourceNote } from "~/core/patterns/evidence/SourceNote";
import type { SourceRef } from "~/core/patterns/types";

export interface QuestionCardProps {
  number: number;
  total: number;
  viewpointName: string;
  question: string;
  /** Three situations, without a direction: the prop for one does not exist (COMPONENTS 4.8). */
  options: Array<{ value: string; label: string }>;
  value: string | null;
  onChange: (value: string) => void;
  note: string;
  onNoteChange: (note: string) => void;
  /** When the answer differs from the role. */
  noteRequired?: boolean;
  /** The examples of the sector. */
  hints?: string[];
  /** What Kordis shows next to the question. Never an answer. */
  facts?: ReactNode;
  source: SourceRef;
  readOnly?: boolean;
}

/**
 * One question with three situations (COMPONENTS 4.8, KORDIS-DESIGN 4.6). Every option has the same
 * form and colour. Nothing is chosen in advance. The link to Leren comes with V.13.
 */
export function QuestionCard({
  number,
  total,
  viewpointName,
  question,
  options,
  value,
  onChange,
  note,
  onNoteChange,
  noteRequired = false,
  hints = [],
  facts,
  source,
  readOnly = false,
}: QuestionCardProps) {
  const text = useText();
  const chosen = options.find((option) => option.value === value);

  return (
    <Card className="max-w-[560px]">
      <div className="mb-3 flex flex-wrap items-center gap-2.5">
        <span className="inline-flex h-[22px] items-center rounded-sm border border-border-subtle bg-surface-sunken px-[9px] text-[12px] leading-none font-medium text-text-secondary tabular-nums">
          {text("question.progress", { number, total })}
        </span>
        <span className="text-[12px] text-text-muted">
          {text("question.viewpoint", { name: viewpointName })}
        </span>
      </div>

      {readOnly ? (
        <div className="flex flex-col gap-1.5">
          <p className="m-0 text-[17px] leading-[26px] font-medium">
            {question}
          </p>
          {chosen && (
            <p className="m-0 text-[14px] leading-[22px]">{chosen.label}</p>
          )}
          {note && (
            <p className="m-0 text-[13px] leading-5 text-text-secondary">
              {note}
            </p>
          )}
        </div>
      ) : (
        <>
          <Field label={question} variant="question">
            <p className="m-0 mb-2.5 text-[13px] leading-5 text-text-muted">
              {text("question.practice")}
            </p>
            {facts && <div className="mb-2.5">{facts}</div>}
            <ChoiceGroup
              name={`question-${number}`}
              value={value}
              onChange={onChange}
              options={options}
            />
          </Field>
          {hints.length > 0 && (
            <div className="mt-3">
              <Disclosure summary={text("question.examples")}>
                <ul className="m-0 list-disc pl-[18px] text-[13px] leading-5 text-text-secondary">
                  {hints.map((hint, index) => (
                    <li key={index}>{hint}</li>
                  ))}
                </ul>
              </Disclosure>
            </div>
          )}
          <div className="mt-4 [&>div]:max-w-none">
            <Field
              label={text("question.note")}
              optional={!noteRequired}
              hint={text(
                noteRequired ? "question.note.required" : "question.note.hint",
              )}
            >
              <Textarea
                name={`question-${number}-note`}
                value={note}
                onChange={onNoteChange}
                rows={3}
              />
            </Field>
          </div>
        </>
      )}

      <div className="mt-3.5">
        <SourceNote source={source} />
      </div>
    </Card>
  );
}
