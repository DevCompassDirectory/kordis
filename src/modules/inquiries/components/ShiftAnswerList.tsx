// The list of an inquiry per shift or per day at the zzp'er (D4 10), the same blocks on D4 and F8: who asks and
// until when, what a yes means, the projects folded with their lines per day, and at the bottom how many he
// answered with the button. The page decides who may answer and where his answer goes.
import { useState } from "react";
import { Link } from "react-router";
import { formatDay, today } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { Accordion, Button, cx, focusRing, InlineNotice } from "~/core/ui";
import { ProjectAnswerGroup } from "~/modules/inquiries/components/ProjectAnswerGroup";
import {
  answerAll,
  assignedOn,
  canAnswer,
  checkShiftReplies,
  groupLines,
  type MyInquiry,
  type MyItem,
  projectAgreements,
  type ProjectReply,
  projectRepliesFrom,
  type Reply,
  replyFrom,
  sameTimeYes,
} from "~/modules/inquiries/inquiries";

/** An inquiry with shift or day lines gets this list instead of AnswerList (D4 10). */
export function isShiftInquiry(inquiry: Pick<MyInquiry, "perShift" | "items">): boolean {
  return !!inquiry.perShift || inquiry.items.some((it) => !!it.shiftId);
}

export function ShiftAnswerList({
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
  onSend: (replies: Reply[], projects: ProjectReply[]) => Promise<"ok" | string>;
}) {
  const text = useText();
  const [replies, setReplies] = useState<Reply[]>(() => inquiry.items.map(replyFrom));
  const [projects, setProjects] = useState<ProjectReply[]>(() => projectRepliesFrom(inquiry));
  const [done, setDone] = useState<{ projectId: string; answer: "yes" | "no" } | null>(null);
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  // A project with something to fix opens when he sends, and stays open: closing it is up to him.
  const [opened, setOpened] = useState<Set<string>>(() => new Set());
  const open = inquiry.state === "sent";
  const lapsedAll = open && inquiry.feedbackBy < today();
  const errors = tried ? checkShiftReplies(inquiry, replies, projects) : new Map();
  const answerable = inquiry.items.filter((it) => canAnswer(inquiry, it));
  const answered = replies.filter((r) => r.answer !== null).length;
  const hasSent = inquiry.items.some((it) => it.response);
  const groups = groupLines(inquiry.items);
  const both = editable ? sameTimeYes(inquiry, replies) : new Set<string>();
  const editableLine = (item: MyItem) => editable && !lapsedAll && canAnswer(inquiry, item);
  const clashes = editable && inquiry.items.some((it) => it.agenda && (it.agenda.jobs.length > 0 || it.agenda.block || it.agenda.holds.length > 0 || !!it.agenda.own));
  const changed = () => {
    setSent(false);
    setDone(null);
  };

  async function send() {
    setTried(true);
    setFailed(null);
    const wrong = checkShiftReplies(inquiry, replies, projects);
    if (wrong.size > 0) {
      setOpened(new Set([...opened, ...wrong.keys()]));
      return;
    }
    setBusy(true);
    try {
      const result = await onSend(replies, projects);
      if (result === "ok") setSent(true);
      else setFailed(result);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div data-answer-list="shifts" className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="m-0 text-[26px] leading-[1.25] font-semibold tracking-[-0.01em] text-balance">{text("answer.title", { orgName: inquiry.orgName })}</h1>
        {inquiry.title && <p className="m-0 text-[16px] leading-[26px] font-medium">{inquiry.title}</p>}
        <p className="m-0 text-[16px] leading-[26px]">{text("answer.lead.shifts", { orgName: inquiry.orgName, date: formatDay(inquiry.feedbackBy) })}</p>
        {inquiry.message && <p className="m-0 text-[15px] leading-6 text-text-secondary">{inquiry.message}</p>}
      </div>
      {open && !lapsedAll && (
        <div className="flex flex-col gap-1 rounded-md border border-border-subtle bg-surface-sunken px-4 py-3">
          <p className="m-0 text-[15px] leading-6 font-medium">{text("answer.means.shifts", { date: formatDay(inquiry.holdUntil ?? inquiry.feedbackBy) })}</p>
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
      {clashes && <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("answer.agenda.note")}</p>}

      <Accordion>
        {groups.map((group) => {
          const project = projects.find((p) => p.projectId === group.projectId)!;
          return (
            <ProjectAnswerGroup
              key={group.projectId}
              group={group}
              replies={replies}
              project={project}
              agreements={projectAgreements(inquiry, group.projectId)}
              assigned={assignedOn(inquiry, group.projectId)}
              editableLine={editableLine}
              sameTime={both}
              orgName={inquiry.orgName}
              defaultOpen={groups.length === 1 || opened.has(group.projectId)}
              done={done?.projectId === group.projectId ? done.answer : null}
              error={errors.get(group.projectId)}
              tried={tried}
              onAnswer={(itemId, answer) => {
                changed();
                setReplies(replies.map((r) => (r.itemId === itemId ? { ...r, answer, days: [] } : r)));
              }}
              onAll={(answer) => {
                changed();
                setReplies(answerAll(inquiry, replies, group.projectId, answer));
                setDone({ projectId: group.projectId, answer });
              }}
              onProject={(next) => {
                changed();
                setProjects(projects.map((p) => (p.projectId === next.projectId ? next : p)));
              }}
            />
          );
        })}
      </Accordion>

      <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("answer.dossier")}</p>

      {open && !lapsedAll && answerable.length > 0 && (
        <div className="sticky bottom-0 flex flex-col gap-3 border-t border-border-subtle bg-surface py-4">
          {editable ? (
            <>
              <p className="m-0 text-[14px] leading-[21px] text-text-secondary">{text("answer.count", { answered, total: inquiry.items.length })}</p>
              <p className="m-0 text-[14px] leading-[21px]">{text("answer.means.shifts", { date: formatDay(inquiry.holdUntil ?? inquiry.feedbackBy) })}</p>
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
