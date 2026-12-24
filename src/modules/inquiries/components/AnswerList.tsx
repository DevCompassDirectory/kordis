// The list of an inquiry at the zzp'er, the same blocks on D4 and F8 (F8 8): who asks and until when, what
// a yes means, the lines per month, and at the bottom how many he answered with the button, which stays in
// view on a long list (D4 8). The page decides who may answer and where it goes after sending.
import { useState } from "react";
import { Link } from "react-router";
import { formatDay, formatMonth, today } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { Button, cx, focusRing, InlineNotice } from "~/core/ui";
import { AnswerLine } from "~/modules/inquiries/components/AnswerLine";
import { canAnswer, checkReplies, type MyInquiry, overlaps, type Reply, replyFrom } from "~/modules/inquiries/inquiries";

export function AnswerList({
  inquiry,
  editable,
  action,
  onSend,
}: {
  inquiry: MyInquiry;
  /** Signed in as the person it went to. Without that the list shows and `action` stands at the bottom. */
  editable: boolean;
  /** In place of the button when he may not answer here: Log in om te antwoorden (D4 9). */
  action?: React.ReactNode;
  onSend: (replies: Reply[]) => Promise<"ok" | string>;
}) {
  const text = useText();
  const [replies, setReplies] = useState<Reply[]>(() => inquiry.items.map(replyFrom));
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const open = inquiry.state === "sent";
  const lapsedAll = open && inquiry.feedbackBy < today();
  const errors = tried ? checkReplies(inquiry, replies) : new Map();
  const answerable = inquiry.items.filter((it) => canAnswer(inquiry, it));
  const answered = replies.filter((r) => r.answer !== null).length;
  const hasSent = inquiry.items.some((it) => it.response);

  const months = new Map<string, typeof inquiry.items>();
  for (const item of inquiry.items) {
    const m = item.startsOn.slice(0, 7);
    months.set(m, [...(months.get(m) ?? []), item]);
  }
  const replyOf = (id: string) => replies.find((r) => r.itemId === id)!;
  const sameDay = (id: string) => {
    const item = inquiry.items.find((it) => it.id === id)!;
    return inquiry.items.some((o) => o.id !== id && overlaps(o, item) && ["yes", "partly"].includes(replyOf(o.id).answer ?? ""));
  };

  async function send() {
    setTried(true);
    setFailed(null);
    if (checkReplies(inquiry, replies).size > 0) return;
    setBusy(true);
    try {
      const result = await onSend(replies);
      if (result === "ok") setSent(true);
      else setFailed(result);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div data-answer-list="" className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="m-0 text-[26px] leading-[1.25] font-semibold tracking-[-0.01em] text-balance">{text("answer.title", { orgName: inquiry.orgName })}</h1>
        {inquiry.title && <p className="m-0 text-[16px] leading-[26px] font-medium">{inquiry.title}</p>}
        <p className="m-0 text-[16px] leading-[26px]">{text("answer.lead", { orgName: inquiry.orgName, date: formatDay(inquiry.feedbackBy) })}</p>
        {inquiry.message && <p className="m-0 text-[15px] leading-6 text-text-secondary">{inquiry.message}</p>}
      </div>
      {open && !lapsedAll && (
        <div className="flex flex-col gap-1 rounded-md border border-border-subtle bg-surface-sunken px-4 py-3">
          <p className="m-0 text-[15px] leading-6 font-medium">{text("answer.means", { date: formatDay(inquiry.holdUntil ?? inquiry.feedbackBy) })}</p>
          <p className="m-0 text-[13px] leading-5 text-text-secondary">
            {text("answer.hold", { days: inquiry.holdDays })}{" "}
            <Link to={href("availability")} className={cx("rounded-sm font-medium text-interactive underline", focusRing)}>
              {text("answer.hold.link")}
            </Link>
          </p>
        </div>
      )}
      {lapsedAll && <InlineNotice title={text("answer.lapsedAll", { orgName: inquiry.orgName })} />}
      {!open && <InlineNotice title={text("answer.closed")} />}
      {editable && inquiry.items.some((it) => it.agenda) && <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("answer.agenda.note")}</p>}

      {[...months.entries()].map(([month, items]) => (
        <section key={month} className="flex flex-col">
          <h2 className="m-0 mb-1 text-[13px] leading-5 font-medium tracking-[0.02em] text-text-secondary uppercase">{formatMonth(month)}</h2>
          <ul className="m-0 flex list-none flex-col p-0">
            {items.map((item) => (
              <AnswerLine
                key={item.id}
                item={item}
                reply={replyOf(item.id)}
                onChange={(r) => {
                  setSent(false);
                  setReplies(replies.map((x) => (x.itemId === r.itemId ? r : x)));
                }}
                editable={editable && !lapsedAll && canAnswer(inquiry, item)}
                closed={!open}
                orgName={inquiry.orgName}
                sameDay={sameDay(item.id)}
                error={errors.get(item.id)}
                tried={tried}
              />
            ))}
          </ul>
        </section>
      ))}

      <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("answer.dossier")}</p>

      {open && !lapsedAll && answerable.length > 0 && (
        <div className="sticky bottom-0 flex flex-col gap-3 border-t border-border-subtle bg-surface py-4">
          {editable ? (
            <>
              <p className="m-0 text-[14px] leading-[21px] text-text-secondary">{text("answer.count", { answered, total: inquiry.items.length })}</p>
              <p className="m-0 text-[14px] leading-[21px]">{text("answer.means", { date: formatDay(inquiry.holdUntil ?? inquiry.feedbackBy) })}</p>
              {sent && (
                <div role="status">
                  <InlineNotice title={text("answer.sent")} />
                </div>
              )}
              {failed && <InlineNotice title={failed} />}
              <div>
                <Button variant="primary" onClick={() => void send()} loading={busy} disabled={busy || answered === 0}>
                  {hasSent || sent ? text("answer.edit") : text("answer.submit")}
                </Button>
              </div>
            </>
          ) : (
            action
          )}
        </div>
      )}
    </div>
  );
}
