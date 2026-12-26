// One answer on E15 (E15 3): the name, the answer with its days, until when a yes holds, his remark, the
// agreement or what he proposes, the other lines he said yes to, and the buttons. Kordis proposes no one:
// the order is the order in which the answers came in (inquiry.order).
import { formatDay, formatMomentDate } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { StatusChip, TermsSummary } from "~/core/patterns";
import { inquiryAnswerState } from "~/core/status/inquiry";
import { href } from "~/core/routing/paths";
import { Button, Disclosure } from "~/core/ui";
import type {
  DetailItem,
  Recipient,
  Response,
} from "~/modules/inquiries/inquiries";

export function AnswerCard({
  item,
  recipient,
  response,
  alsoYes,
  open,
  full,
  busy,
  onAssign,
  onNotThisTime,
}: {
  item: DetailItem;
  recipient: Recipient;
  response: Response | null;
  /** Other lines of this inquiry on the same days with a yes of his. */
  alsoYes: string[];
  /** The inquiry still runs: buttons stand. */
  open: boolean;
  full: boolean;
  busy: boolean;
  onAssign: () => void;
  onNotThisTime: () => void;
}) {
  const text = useText();
  const state = inquiryAnswerState(response);
  const yes = response?.answer === "yes" || response?.answer === "partly";
  let answer: string;
  if (!response)
    answer = recipient.viewedAt
      ? `${text("inquiry.answer.none")} · ${text("inquiry.answer.opened")}`
      : `${text("inquiry.answer.none")} · ${text("inquiry.answer.notOpened")}`;
  else if (response.answer === "partly")
    answer = text("inquiry.answer.partly", {
      days: (response.days ?? []).map(formatDay).join(", "),
    });
  else answer = text(`inquiry.answer.${response.answer}` as const);
  const lapsed = state === "lapsed";
  const assignLabel =
    response?.proposedTerms && !lapsed
      ? text("inquiry.assign.accept")
      : lapsed
        ? text("inquiry.assign.invite")
        : text("inquiry.assign");

  return (
    <li
      data-answer={recipient.id}
      data-state={state}
      className="flex flex-col gap-2 border-t border-border-subtle py-3 first:border-t-0"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="text-[15px] leading-6 font-medium">
          {recipient.name}
          {recipient.orgName && recipient.orgName !== recipient.name ? (
            <span className="font-normal text-text-secondary">
              {" "}
              · {recipient.orgName}
            </span>
          ) : null}
        </span>
        {response?.outcome && (
          <StatusChip status={{ kind: "inquiry_answer", state }} />
        )}
      </div>
      <p className="m-0 text-[14px] leading-[21px]">{answer}</p>
      {response && yes && !response.outcome && response.validUntil && (
        <p className="m-0 text-[13px] leading-5 text-text-secondary">
          {text("inquiry.answer.validUntil", {
            date: formatDay(response.validUntil),
          })}
        </p>
      )}
      {response?.changedAt && (
        <p className="m-0 text-[13px] leading-5 text-text-secondary">
          {text("inquiry.answer.changed", {
            date: formatMomentDate(response.changedAt),
          })}
        </p>
      )}
      {response?.note && (
        <p className="m-0 text-[14px] leading-[21px] text-text-secondary">
          {response.note}
        </p>
      )}
      {response && yes && (
        <p className="m-0 text-[13px] leading-5 text-text-secondary">
          {response.agreementName
            ? text("answer.line.terms", { name: response.agreementName })
            : !response.proposedTerms
              ? text("answer.line.noTerms")
              : ""}
        </p>
      )}
      {response?.proposedTerms && (
        <Disclosure summary={text("inquiry.answer.otherTerms")}>
          <div className="flex flex-col gap-2">
            <TermsSummary
              terms={response.proposedTerms}
              origin={{ kind: "job" }}
              heading={false}
            />
            {response.termsNote && (
              <p className="m-0 text-[14px] leading-[21px]">
                {text("inquiry.answer.termsNote", { note: response.termsNote })}
              </p>
            )}
            {!lapsed && (
              <p className="m-0 text-[13px] leading-5 text-text-secondary">
                {text("inquiry.assign.acceptNote", { name: recipient.name })}
              </p>
            )}
          </div>
        </Disclosure>
      )}
      {alsoYes.length > 0 && (
        <p className="m-0 text-[13px] leading-5 text-text-secondary">
          {text("inquiry.answer.also", { lines: alsoYes.join(", ") })}
        </p>
      )}
      {response?.outcome === "assigned" && (
        <div>
          <Button
            variant="ghost"
            href={href("projectTeam", { id: item.projectId })}
          >
            {text("inquiry.assign.toJob")}
          </Button>
        </div>
      )}
      {open && response && yes && !response.outcome && (
        <div className="flex flex-wrap gap-2">
          {!full && (
            <Button
              variant="primary"
              onClick={onAssign}
              loading={busy}
              disabled={busy}
            >
              {assignLabel}
            </Button>
          )}
          <Button onClick={onNotThisTime} disabled={busy}>
            {text("inquiry.notThisTime")}
          </Button>
        </div>
      )}
      {!recipient.hasAgreement &&
        open &&
        response &&
        yes &&
        !response.outcome &&
        !response.proposedTerms && (
          <p className="m-0 text-[13px] leading-5 text-text-secondary">
            {text("inquiry.assign.noAgreement", { name: recipient.name })}
          </p>
        )}
    </li>
  );
}
