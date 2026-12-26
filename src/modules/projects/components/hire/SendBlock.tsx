// Blok 4 Versturen (E6 3): a message that may stay empty, until when he can answer, the summary and the
// buttons. After sending the job lies fixed; the button says so. The fast route comes with 2.11: until
// then a concept only says what holds it back.
import { formatDay, formatMoney } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import type { TermsValues } from "~/core/patterns/types";
import { Button, Card, DateInput, Disclosure, Field, InlineNotice, Textarea } from "~/core/ui";

export interface Summary {
  who: string | null;
  roles: string[];
  startsOn: string | null;
  endsOn: string | null;
  /** The name of the standing agreement, or null for terms of their own. */
  agreementName: string | null;
  terms: TermsValues | null;
  deadline: string | null;
}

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
  summary,
  missing,
  blockers,
  gapMonths,
  busy,
  onDraft,
  onSend,
  failed,
  withShifts = false,
  withDraft = true,
}: {
  name: string;
  message: string;
  onMessage: (message: string) => void;
  deadline: string | null;
  onDeadline: (deadline: string | null) => void;
  maxDeadline: string | null;
  deadlineError?: string;
  summary: Summary;
  missing: boolean;
  blockers: string[] | null;
  gapMonths: number;
  busy: "draft" | "send" | null;
  onDraft: () => void;
  onSend: () => void;
  failed: string | null;
  /** From Inhuur: he answers per shift (TEKSTEN-APP-MPA 8). */
  withShifts?: boolean;
  /** Under a crew request there is no concept to keep: the slots go along only when sending (ARCHITECTUUR 3.109). */
  withDraft?: boolean;
}) {
  const text = useText();
  const empty = text("hire.summary.empty");
  const price =
    summary.terms && summary.terms.rateCents !== null ? `${formatMoney(summary.terms.rateCents)} ${text(`terms.summary.price.unit.${summary.terms.rateUnit}`)}` : null;
  const shown = (blockers ?? []).filter((b): b is keyof typeof blockerKey => b in blockerKey);

  return (
    <Card title={text("hire.send.title")}>
      <div data-block="send" className="flex flex-col gap-5">
        <div className="max-w-[560px]">
          <Field label={text("hire.send.message", { name })} optional>
            <Textarea name="hire-message" value={message} onChange={onMessage} rows={3} />
          </Field>
        </div>
        <div className="max-w-[240px]">
          <Field label={text("hire.send.deadline")} error={deadlineError}>
            <DateInput name="hire-deadline" value={deadline} max={maxDeadline ?? undefined} onChange={onDeadline} />
          </Field>
        </div>

        <section data-summary="" aria-label={text("hire.send.summary")} className="rounded-md border border-border-subtle bg-surface-sunken px-4 py-3">
          <p className="m-0 mb-2 text-[13px] leading-5 font-medium text-text-secondary">{text("hire.send.summary")}</p>
          <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-[14px] leading-[21px]">
            <dt className="text-text-secondary">{text("hire.summary.who")}</dt>
            <dd className="m-0">{summary.who ?? empty}</dd>
            <dt className="text-text-secondary">{text("hire.summary.roles")}</dt>
            <dd className="m-0">{summary.roles.length > 0 ? summary.roles.join(", ") : empty}</dd>
            <dt className="text-text-secondary">{text("hire.summary.days")}</dt>
            <dd className="m-0">{summary.startsOn && summary.endsOn ? `${formatDay(summary.startsOn)} · ${formatDay(summary.endsOn)}` : empty}</dd>
            <dt className="text-text-secondary">{text("hire.summary.terms")}</dt>
            <dd className="m-0">
              {summary.agreementName ? text("hire.terms.standing", { name: summary.agreementName }) : text("hire.summary.ownTerms")}
              {price ? ` · ${price}` : ""}
            </dd>
            <dt className="text-text-secondary">{text("hire.summary.deadline")}</dt>
            <dd className="m-0">{summary.deadline ? formatDay(summary.deadline) : empty}</dd>
          </dl>
        </section>

        {missing && <InlineNotice title={text("hire.send.missing", { name })} />}
        {shown.length > 0 && (
          <Disclosure summary={text("hire.fast.why")}>
            <ul className="m-0 flex list-disc flex-col gap-1 pl-5 text-[14px] leading-[21px]">
              {shown.map((b) => (
                <li key={b}>{text(blockerKey[b], { name, months: gapMonths })}</li>
              ))}
            </ul>
          </Disclosure>
        )}
        {failed && <InlineNotice variant="alert" title={failed} />}

        <div className="flex flex-col gap-2 border-t border-border-subtle pt-5">
          <div className="flex flex-wrap gap-2">
            <Button variant="primary" loading={busy === "send"} disabled={busy !== null} onClick={onSend}>
              {text("hire.send.submit")}
            </Button>
            {withDraft && (
              <Button variant="secondary" loading={busy === "draft"} disabled={busy !== null} onClick={onDraft}>
                {text("hire.send.draft")}
              </Button>
            )}
          </div>
          <p className="m-0 text-[13px] leading-5 text-text-secondary">{withShifts ? text("hire.send.note.shifts", { name }) : text("hire.send.note")}</p>
        </div>
      </div>
    </Card>
  );
}
