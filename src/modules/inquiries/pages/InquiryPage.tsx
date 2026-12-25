// E15 Uitvraag, /uitvragen/:id (E15, ARCHITECTUUR 3.76): who can where, and assigning. Per project every line
// with the answers in the order they came in; per person a grid on a wide screen. Assigning, Dit keer niet,
// reminding, closing and withdrawing each go through their function. Kordis assigns and proposes no one.
// An inquiry per shift (P.11) opens Inhuur of its project; one over more projects the list of its projects.
import "~/core/i18n/inquiries";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router";
import { errorText } from "~/core/data/functionError";
import type { FunctionError } from "~/core/data/callFunction";
import { formatDay, formatMomentDate, today } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { StatusChip } from "~/core/patterns";
import { href } from "~/core/routing/paths";
import { Button, Card, ConfirmDialog, ErrorState, InlineNotice, List, ListRow, Skeleton, Tabs, useToast } from "~/core/ui";
import { AnswerCard } from "~/modules/inquiries/components/AnswerCard";
import { AnswerGrid } from "~/modules/inquiries/components/AnswerGrid";
import { assign, closeInquiry, type Detail, fetchDetail, fetchInquiryProjects, type InquiryProjects, overlaps, remindInquiry } from "~/modules/inquiries/inquiries";

const dayMs = 86_400_000;
const daysUntil = (day: string) => Math.round((Date.parse(`${day}T12:00:00Z`) - Date.parse(`${today()}T12:00:00Z`)) / dayMs);

export default function InquiryPage() {
  const { id = "" } = useParams();
  // An inquiry per shift is read in Inhuur of its project; over more projects a short list leads there (E13 10, E15 10).
  const projects = useQuery({ queryKey: ["inquiryProjects", id], queryFn: () => fetchInquiryProjects(id) });
  if (projects.isPending) {
    return (
      <PageShell title={null} primaryAction={null}>
        <Skeleton shape="card" />
      </PageShell>
    );
  }
  const shifts = projects.data?.perShift ? projects.data : null;
  if (shifts && shifts.projects.length === 1) return <Navigate replace to={`${href("projectTeam", { id: shifts.projects[0]!.id })}?uitvraag=${id}`} />;
  if (shifts && shifts.projects.length > 1) return <InquiryProjectList inquiry={shifts} />;
  return <InquiryDetail id={id} />;
}

/** The projects of an inquiry per shift, each with how many places are assigned and a link to its Inhuur. */
export function InquiryProjectList({ inquiry }: { inquiry: InquiryProjects }) {
  const text = useText();
  return (
    <PageShell
      title={inquiry.title ?? text("inquiries.title")}
      primaryAction={null}
      back={{ label: text("inquiries.title"), href: href("inquiries") }}
      notice={inquiry.state !== "sent" && inquiry.state !== "draft" ? <StatusChip status={{ kind: "inquiry", state: inquiry.state }} /> : undefined}
    >
      <div data-page="inquiry-projects" className="flex max-w-[760px] flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="m-0 text-[17px] leading-6 font-semibold">{text("inquiry.projects.title", { count: inquiry.projects.length })}</h2>
          <p className="m-0 text-[14px] leading-[21px] text-text-secondary">{text("inquiry.projects.lead")}</p>
        </div>
        <List columns={["minmax(0,1.6fr)", "minmax(0,1fr)"]}>
          {inquiry.projects.map((p) => (
            <ListRow
              key={p.id}
              href={`${href("projectTeam", { id: p.id })}?uitvraag=${inquiry.id}`}
              primary={
                <span className="flex flex-col">
                  <span className="font-medium">{p.name}</span>
                  <span className="text-[14px] text-text-secondary">{text("inquiry.projects.toTeam", { project: p.name })}</span>
                </span>
              }
              secondary={[text("inquiries.row.places", { assigned: p.assigned, total: p.total })]}
            />
          ))}
        </List>
      </div>
    </PageShell>
  );
}

function InquiryDetail({ id }: { id: string }) {
  const text = useText();
  const detail = useQuery({ queryKey: ["inquiry", id], queryFn: () => fetchDetail(id) });
  if (detail.isError) {
    return (
      <PageShell title={null} primaryAction={null}>
        <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={() => void detail.refetch()} />
      </PageShell>
    );
  }
  if (detail.isPending) {
    return (
      <PageShell title={null} primaryAction={null}>
        <Skeleton shape="card" />
      </PageShell>
    );
  }
  if (!detail.data || detail.data.state === "draft") {
    return (
      <PageShell title={null} primaryAction={null}>
        <ErrorState title={text("common.error.notFound")} />
      </PageShell>
    );
  }
  return <Inquiry detail={detail.data} />;
}

function Inquiry({ detail }: { detail: Detail }) {
  const text = useText();
  const toast = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [view, setView] = useState<"project" | "person">("project");
  const [busy, setBusy] = useState<string | null>(null);
  const [dialog, setDialog] = useState<"close" | "cancel" | null>(null);
  const open = detail.state === "sent";
  const lapsedAll = open && detail.feedbackBy < today();
  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ["inquiry", detail.id] });
    void queryClient.invalidateQueries({ queryKey: ["inquiries"] });
  };
  const respondents = new Set(detail.responses.map((r) => r.recipientId)).size;
  const assigned = detail.items.reduce((n, it) => n + it.assigned, 0);
  const places = detail.items.reduce((n, it) => n + it.places, 0);
  const unheard = detail.recipients.filter((rc) => detail.responses.some((r) => r.recipientId === rc.id && !r.outcome) || !detail.responses.some((r) => r.recipientId === rc.id)).length;
  const lineName = (itemId: string) => {
    const it = detail.items.find((x) => x.id === itemId);
    return it ? `${it.projectName}, ${it.roleName}` : "";
  };

  function problem(error: FunctionError, name: string) {
    const known: Record<string, string> = {
      full: text("inquiry.full"),
      closed: text("inquiry.error.closed"),
      decided: text("inquiry.error.decided"),
      connection: text("inquiry.error.connection", { name }),
      reminded: text("inquiry.remind.already"),
    };
    const e = errorText(error);
    toast.problem(error.code === "conflict" && error.reason && known[error.reason] ? known[error.reason]! : text(e.key, e.values));
  }

  async function decide(responseId: string, action: "assign" | "not_this_time", name: string) {
    setBusy(responseId);
    try {
      const result = await assign(responseId, action);
      if (!result.ok) return problem(result.error, name);
      const { result: what, bookingIds, projectId } = result.data;
      if (what === "draft" && projectId && bookingIds[0]) {
        void navigate(`${href("projectHire", { id: projectId })}?concept=${bookingIds[0]}`);
        return;
      }
      toast.confirm(
        what === "accepted" ? text("inquiry.assign.done", { name }) : what === "invited" ? text("inquiry.assign.invited", { name }) : text("inquiry.notThisTime.done", { name }),
      );
      refresh();
    } catch {
      toast.problem(text("common.error.generic"));
    } finally {
      setBusy(null);
    }
  }

  async function remind() {
    setBusy("remind");
    try {
      const result = await remindInquiry(detail.id);
      if (!result.ok) return problem(result.error, "");
      toast.confirm(result.data.reminded > 0 ? text("inquiry.remind.done", { count: result.data.reminded }) : text("inquiry.remind.none"));
      refresh();
    } catch {
      toast.problem(text("common.error.generic"));
    } finally {
      setBusy(null);
    }
  }

  async function finish(action: "close" | "cancel") {
    const result = await closeInquiry(detail.id, action);
    if (!result.ok) throw new Error(result.error.code);
    toast.confirm(action === "close" ? text("inquiry.close.done") : text("inquiry.cancel.done"));
    refresh();
  }

  const left = daysUntil(detail.feedbackBy);
  return (
    <PageShell
      title={detail.title ?? text("inquiries.title")}
      subtitle={detail.sentAt ? text("inquiries.row.sent", { date: formatMomentDate(detail.sentAt), until: formatDay(detail.feedbackBy) }) : undefined}
      primaryAction={null}
      back={{ label: text("inquiries.title"), href: href("inquiries") }}
      width="wide"
      notice={!open ? <StatusChip status={{ kind: "inquiry", state: detail.state }} /> : undefined}
    >
      <div data-page="inquiry" className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          {open && !lapsedAll && <p className="m-0 text-[15px] leading-6">{text("inquiry.until", { date: formatDay(detail.feedbackBy), days: left })}</p>}
          {lapsedAll && <InlineNotice title={text("inquiry.lapsed")} />}
          {!open && <InlineNotice title={text("inquiry.closedNote")} />}
          <p className="m-0 text-[15px] leading-6 text-text-secondary">
            {text("inquiry.count", { answered: respondents, total: detail.recipients.length, assigned, places })}
          </p>
          <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("inquiry.order")}</p>
          {detail.message && (
            <p className="m-0 text-[14px] leading-[21px]">
              <span className="text-text-secondary">{text("inquiry.message", { name: detail.createdBy ?? "" })}: </span>
              {detail.message}
            </p>
          )}
        </div>

        <div className="hidden md:block">
          <Tabs
            tabs={[
              { key: "project", label: text("inquiry.view.project") },
              { key: "person", label: text("inquiry.view.person") },
            ]}
            active={view}
            onChange={(k) => setView(k as "project" | "person")}
          />
        </div>

        {view === "person" && (
          <div className="hidden md:block">
            <Card>
              <AnswerGrid detail={detail} />
            </Card>
          </div>
        )}
        <div className={view === "person" ? "md:hidden" : undefined}>
          <div className="flex flex-col gap-4">
            {detail.items.map((item) => {
              const full = item.assigned >= item.places;
              const responses = detail.responses.filter((r) => r.itemId === item.id);
              const waiting = detail.recipients.filter((rc) => !rc.skipped.includes(item.id) && !responses.some((r) => r.recipientId === rc.id));
              const yesOpen = responses.some((r) => !r.outcome && (r.answer === "yes" || r.answer === "partly"));
              return (
                <Card key={item.id} title={`${item.projectName} · ${item.roleName}`}>
                  <div data-line={item.id} className="flex flex-col gap-2">
                    <p className="m-0 text-[14px] leading-[21px] text-text-secondary">
                      {text("common.period", { from: formatDay(item.startsOn), to: formatDay(item.endsOn) })} ·{" "}
                      {text("inquiries.row.places", { assigned: item.assigned, total: item.places })}
                    </p>
                    {full && yesOpen && open && <InlineNotice title={text("inquiry.full")} />}
                    <ul className="m-0 flex list-none flex-col p-0">
                      {responses.map((r) => {
                        const rc = detail.recipients.find((x) => x.id === r.recipientId)!;
                        const alsoYes = detail.responses
                          .filter((o) => o.recipientId === r.recipientId && o.itemId !== item.id && (o.answer === "yes" || o.answer === "partly"))
                          .filter((o) => {
                            const other = detail.items.find((x) => x.id === o.itemId);
                            return other ? overlaps(other, item) : false;
                          })
                          .map((o) => lineName(o.itemId));
                        return (
                          <AnswerCard
                            key={r.id}
                            item={item}
                            recipient={rc}
                            response={r}
                            alsoYes={r.answer === "no" ? [] : alsoYes}
                            open={open}
                            full={full}
                            busy={busy === r.id}
                            onAssign={() => void decide(r.id, "assign", rc.name)}
                            onNotThisTime={() => void decide(r.id, "not_this_time", rc.name)}
                          />
                        );
                      })}
                      {waiting.map((rc) => (
                        <AnswerCard key={rc.id} item={item} recipient={rc} response={null} alsoYes={[]} open={open} full={full} busy={false} onAssign={() => undefined} onNotThisTime={() => undefined} />
                      ))}
                    </ul>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>

        {open && (
          <div className="flex flex-wrap gap-3 border-t border-border-subtle pt-5">
            <Button onClick={() => void remind()} loading={busy === "remind"} disabled={busy !== null}>
              {text("inquiry.remind")}
            </Button>
            <Button onClick={() => setDialog("close")}>{text("inquiry.close")}</Button>
            <Button variant="ghost" onClick={() => setDialog("cancel")}>
              {text("inquiry.cancel")}
            </Button>
          </div>
        )}
      </div>
      <ConfirmDialog
        open={dialog === "close"}
        onClose={() => setDialog(null)}
        title={text("inquiry.close.title")}
        body={text("inquiry.close.body", { count: unheard })}
        confirmVerb={text("inquiry.close")}
        onConfirm={() => finish("close")}
      />
      <ConfirmDialog
        open={dialog === "cancel"}
        onClose={() => setDialog(null)}
        title={text("inquiry.cancel")}
        body={text("inquiry.cancel.body")}
        confirmVerb={text("inquiry.cancel")}
        variant="danger"
        onConfirm={() => finish("cancel")}
      />
    </PageShell>
  );
}
