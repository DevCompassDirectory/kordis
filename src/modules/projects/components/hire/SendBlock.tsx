// Blok 4 Uitnodiging (E6 3): a message that may stay empty, and until when he can answer, the two parts of the
// invitation that Uitnodiging versturen sends. The fast route comes with 2.11: until then a concept only says what
// holds it back. The summary and the buttons stand in SendSummary: on a wide page beside the blocks, otherwise under
// them; on a phone the buttons of the page stand in the bar at the bottom (HireForms).
import { useText } from "~/core/i18n/useText";
import { Card, DateInput, Disclosure, Field, Textarea } from "~/core/ui";

const blockerKey = {
  no_standing_agreement: "hire.fast.blocker.noAgreement",
  passport_not_shared: "hire.fast.blocker.noSharing",
  no_valid_intake: "hire.fast.blocker.intake",
  certificate_missing: "hire.fast.blocker.certificate",
  certificate_needs_manual_check: "hire.fast.blocker.manual",
  last_contact_too_long_ago: "hire.fast.blocker.gap",
} as const;

export function SendBlock({
  name,
  message,
  onMessage,
  deadline,
  onDeadline,
  maxDeadline,
  deadlineError,
  blockers,
  gapMonths,
}: {
  /** The person, the address, or deze persoon while nobody is chosen. */
  name: string;
  message: string;
  onMessage: (message: string) => void;
  deadline: string | null;
  onDeadline: (deadline: string | null) => void;
  maxDeadline: string | null;
  deadlineError?: string;
  blockers: string[] | null;
  gapMonths: number;
}) {
  const text = useText();
  const shown = (blockers ?? []).filter(
    (b): b is keyof typeof blockerKey => b in blockerKey,
  );

  return (
    <Card title={text("hire.send.title")}>
      <div data-block="send" className="flex flex-col gap-5">
        <Field label={text("hire.send.message", { name })} optional>
          <Textarea
            name="hire-message"
            value={message}
            onChange={onMessage}
            rows={3}
          />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={text("hire.send.deadline")} error={deadlineError}>
            <DateInput
              name="hire-deadline"
              value={deadline}
              max={maxDeadline ?? undefined}
              onChange={onDeadline}
            />
          </Field>
        </div>
        {shown.length > 0 && (
          <Disclosure summary={text("hire.fast.why")}>
            <ul className="m-0 flex list-disc flex-col gap-1 pl-5 text-[14px] leading-[22px] text-text-secondary">
              {shown.map((b) => (
                <li key={b}>
                  {text(blockerKey[b], { name, months: gapMonths })}
                </li>
              ))}
            </ul>
          </Disclosure>
        )}
      </div>
    </Card>
  );
}
