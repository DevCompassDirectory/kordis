// The end of Persoon inhuren (E6 3): the summary of what goes out, what to know before sending, and the buttons,
// with the line that the job lies fixed after sending. On a wide page it stands beside the blocks and stays in view
// while you fill in (HireForms); in a panel and on a phone it follows the blocks. As a page on a phone the buttons
// stand in the bar at the bottom (buttonsInBar), so they are not here a second time. A price only stands here, on
// the page of whoever hires, never in a notification or a mail.
import type { ReactNode } from "react";
import { formatDay, formatMoney } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { Period } from "~/core/patterns";
import type { TermsValues } from "~/core/patterns/types";
import { Button, Card, cx, InlineNotice } from "~/core/ui";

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

export function SendSummary({
  name,
  summary,
  missing,
  busy,
  onDraft,
  onSend,
  failed,
  withShifts = false,
  withDraft = true,
  buttonsInBar = false,
}: {
  name: string;
  summary: Summary;
  missing: boolean;
  busy: "draft" | "send" | null;
  onDraft: () => void;
  onSend: () => void;
  failed: string | null;
  /** From Inhuur: he answers per shift (TEKSTEN-APP-MPA 8). */
  withShifts?: boolean;
  /** Under a crew request there is no concept to keep: the slots go along only when sending (ARCHITECTUUR 3.109). */
  withDraft?: boolean;
  /** On a phone the page carries the buttons in its bar at the bottom (rule 3): then they are hidden here. */
  buttonsInBar?: boolean;
}) {
  const text = useText();
  const empty = (
    <span className="text-text-muted">{text("hire.summary.empty")}</span>
  );
  const price =
    summary.terms && summary.terms.rateCents !== null
      ? `${formatMoney(summary.terms.rateCents)} ${text(`terms.summary.price.unit.${summary.terms.rateUnit}`)}`
      : null;
  const rows: Array<{ key: string; label: string; value: ReactNode }> = [
    {
      key: "who",
      label: text("hire.summary.who"),
      value: summary.who ?? empty,
    },
    {
      key: "roles",
      label: text("hire.summary.roles"),
      value: summary.roles.length > 0 ? summary.roles.join(", ") : empty,
    },
    {
      key: "days",
      label: text("hire.summary.days"),
      value:
        summary.startsOn && summary.endsOn ? (
          <Period days={{ from: summary.startsOn, to: summary.endsOn }} />
        ) : (
          empty
        ),
    },
    {
      key: "terms",
      label: text("hire.summary.terms"),
      value: (
        <>
          {summary.agreementName
            ? text("hire.terms.standing", { name: summary.agreementName })
            : text("hire.summary.ownTerms")}
          {price && (
            <>
              {" · "}
              <span className="whitespace-nowrap">{price}</span>
            </>
          )}
        </>
      ),
    },
    {
      key: "deadline",
      label: text("hire.summary.deadline"),
      value: summary.deadline ? formatDay(summary.deadline) : empty,
    },
  ];

  return (
    <div data-send-summary="" className="flex min-w-0 flex-col gap-4">
      <div data-summary="">
        <Card title={text("hire.send.summary")} region flush>
          {/* The label above the value in a narrow column, beside it once the card has room. */}
          <dl className="@container m-0">
            {rows.map((row) => (
              <div
                key={row.key}
                data-summary-row={row.key}
                className="grid gap-0.5 border-b border-border-subtle px-4 py-2.5 last:border-b-0 @sm:grid-cols-[8rem_minmax(0,1fr)] @sm:gap-3"
              >
                <dt className="text-[12px] leading-[18px] text-text-muted @sm:text-[13px] @sm:leading-5">
                  {row.label}
                </dt>
                <dd className="m-0 min-w-0 text-[14px] leading-5 tabular-nums [overflow-wrap:anywhere]">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        </Card>
      </div>

      {missing && <InlineNotice title={text("hire.send.missing", { name })} />}
      {failed && <InlineNotice variant="alert" title={failed} />}

      <div className="flex flex-col gap-2">
        {/* Side by side under a form, under each other at the same width beside it and on a phone (rule 12). */}
        <div
          className={cx(
            "flex flex-col gap-2 sm:flex-row sm:flex-wrap @3xl:flex-col",
            buttonsInBar && "max-sm:hidden",
          )}
        >
          <Button
            variant="primary"
            className="max-sm:w-full @3xl:w-full"
            loading={busy === "send"}
            disabled={busy !== null}
            onClick={onSend}
          >
            {text("hire.send.submit")}
          </Button>
          {withDraft && (
            <Button
              variant="secondary"
              className="max-sm:w-full @3xl:w-full"
              loading={busy === "draft"}
              disabled={busy !== null}
              onClick={onDraft}
            >
              {text("hire.send.draft")}
            </Button>
          )}
        </div>
        <p className="m-0 text-[13px] leading-5 text-text-secondary">
          {withShifts
            ? text("hire.send.note.shifts", { name })
            : text("hire.send.note")}
        </p>
      </div>
    </div>
  );
}
