// Blok 3 Versturen (E14 3): the title, a message that may stay empty, until when he gives feedback, and the
// summary. The title and the date stand next to each other, the message under them across the card. The date is a
// promise: the field says what it means. No amounts anywhere (E14 8).
import { formatDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import {
  Button,
  Card,
  DateInput,
  Field,
  InlineNotice,
  Textarea,
  TextInput,
} from "~/core/ui";

export function InquirySendBlock({
  title,
  titleOptional = false,
  onTitle,
  message,
  onMessage,
  feedbackBy,
  onFeedbackBy,
  minDate,
  lateProject,
  lines,
  people,
  errors,
  busy,
  onDraft,
  onSend,
  failed,
}: {
  title: string;
  onTitle: (v: string) => void;
  message: string;
  onMessage: (v: string) => void;
  feedbackBy: string | null;
  onFeedbackBy: (v: string | null) => void;
  minDate: string;
  /** The first project in the list that starts before the date (E14 5). */
  lateProject: string | null;
  lines: number;
  people: number;
  /** In the panel in Inhuur the title may stay empty: it is then named after the projects (27-12). */
  titleOptional?: boolean;
  errors: { title?: string; message?: string; deadline?: string };
  busy: "draft" | "send" | null;
  onDraft: () => void;
  onSend: () => void;
  failed: string | null;
}) {
  const text = useText();
  return (
    <Card title={text("inquiry.new.send")}>
      <div data-block="send" className="flex flex-col gap-5">
        {/* The fields on one grid of two equal columns (redesign rule 12): the title and the date, each half the card
            from 640px, and the message across both, so every right edge lines up. */}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label={text("inquiry.new.name")}
            optional={titleOptional}
            hint={titleOptional ? text("inquiry.new.name.hint") : undefined}
            error={errors.title}
          >
            <TextInput name="inquiry-title" value={title} onChange={onTitle} />
          </Field>
          <Field
            label={text("inquiry.new.deadline")}
            hint={text("inquiry.new.deadline.hint")}
            error={errors.deadline}
          >
            <DateInput
              name="inquiry-deadline"
              value={feedbackBy}
              min={minDate}
              onChange={onFeedbackBy}
            />
          </Field>
          <div className="sm:col-span-2">
            <Field
              label={text("inquiry.new.message")}
              optional
              error={errors.message}
            >
              <Textarea
                name="inquiry-message"
                value={message}
                onChange={onMessage}
                rows={3}
              />
            </Field>
          </div>
        </div>
        {lateProject && (
          <InlineNotice
            title={text("inquiry.new.deadline.late", {
              projectName: lateProject,
            })}
          />
        )}
        <section
          data-summary=""
          className="flex flex-col gap-1 rounded-md bg-surface-sunken px-4 py-3 text-[14px] leading-[22px]"
        >
          <p className="m-0 font-medium">
            {text("inquiry.new.summary", { lines, people })}
          </p>
          {feedbackBy && (
            <p className="m-0 text-text-secondary">
              {text("inquiry.new.deadline")} {formatDay(feedbackBy)}
            </p>
          )}
        </section>
        <div className="flex flex-col gap-1">
          <p className="m-0 text-[13px] leading-5 text-text-secondary">
            {text("inquiry.new.note")}
          </p>
          <p className="m-0 text-[13px] leading-5 text-text-secondary">
            {text("inquiry.new.private")}
          </p>
        </div>
        {failed && <InlineNotice title={failed} />}
        <div className="flex flex-wrap gap-2 border-t border-border-subtle pt-4">
          <Button
            variant="primary"
            onClick={onSend}
            loading={busy === "send"}
            disabled={busy !== null}
          >
            {text("inquiry.new.submit")}
          </Button>
          <Button
            onClick={onDraft}
            loading={busy === "draft"}
            disabled={busy !== null}
          >
            {text("inquiry.new.draft")}
          </Button>
        </div>
      </div>
    </Card>
  );
}
