// E13 Uitvragen, /uitvragen (E13, ARCHITECTUUR 3.76): every inquiry of the company, in three tabs, with how
// far it is. What asks for attention stands with it: the date close by, or answers to assign. An inquiry
// whose date has passed with places still open goes on top. Uitvraag maken asks the project first (P.11).
import "~/core/i18n/inquiries";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useActiveParty } from "~/core/auth/activeParty";
import { useHireState } from "~/core/auth/hire";
import { errorText } from "~/core/data/functionError";
import { formatDay, formatMomentDate, today } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { href } from "~/core/routing/paths";
import { Button, EmptyState, ErrorState, List, ListRow, Skeleton, Tabs } from "~/core/ui";
import { InquirySides } from "~/modules/inquiries/components/InquirySides";
import { type CompanyTab, companyTab, fetchDraftContext, fetchInquiries, type InquiryRow, lapsedOpen } from "~/modules/inquiries/inquiries";

const tabs: CompanyTab[] = ["draft", "running", "closed"];

export default function InquiriesPage() {
  const party = useActiveParty();
  if (party.status !== "ready") return <Skeleton shape="card" />;
  return <Inquiries party={party.party} />;
}

function Inquiries({ party }: { party: Parameters<typeof useHireState>[0] }) {
  const text = useText();
  const hire = useHireState(party);
  const list = useQuery({ queryKey: ["inquiries", party.orgId], queryFn: () => fetchInquiries(party.orgId) });
  const [chosen, setChosen] = useState<CompanyTab | null>(null);
  // Empty: an empty network goes first (E13 5).
  const context = useQuery({ queryKey: ["inquiryContext", party.orgId], queryFn: () => fetchDraftContext(party.orgId), enabled: list.data?.length === 0 });
  // Reading can always; a new inquiry asks the right to hire (E13 5, E00 2).
  const blocked = hire && !hire.canHire ? errorText({ code: "cannot_hire", reason: hire.reason }) : null;
  const create =
    hire && !hire.canHire && hire.reason === "no_role"
      ? null
      : { label: text("inquiries.create"), href: href("inquiryNew"), disabled: !hire || !hire.canHire, disabledReason: blocked ? text(blocked.key, blocked.values) : undefined };

  let body;
  if (list.isError) {
    body = <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={() => void list.refetch()} />;
  } else if (list.isPending) {
    body = (
      <div aria-hidden="true" className="flex flex-col gap-3">
        <Skeleton shape="row" />
        <Skeleton shape="row" />
      </div>
    );
  } else if (list.data.length === 0) {
    body = (
      <EmptyState
        title={text("inquiries.empty.title")}
        body={context.data && context.data.people.length === 0 ? text("inquiries.empty.noNetwork") : text("inquiries.empty.body.planning")}
        action={
          context.data && context.data.people.length === 0 ? (
            <Button href={href("network")}>{text("inquiries.toNetwork")}</Button>
          ) : create && !create.disabled ? (
            <Button variant="primary" href={create.href}>
              {create.label}
            </Button>
          ) : undefined
        }
      />
    );
  } else {
    const all = list.data;
    const byTab = (tab: CompanyTab) => all.filter((r) => companyTab(r) === tab);
    const active = chosen ?? (byTab("running").length > 0 ? "running" : byTab("draft").length > 0 ? "draft" : "closed");
    const shown = [...byTab(active)].sort((a, b) => Number(lapsedOpen(b)) - Number(lapsedOpen(a)));
    body = (
      <div className="flex flex-col gap-5">
        <Tabs tabs={tabs.map((t) => ({ key: t, label: text(`inquiries.tab.${t}` as const), count: byTab(t).length }))} active={active} onChange={(k) => setChosen(k as CompanyTab)} />
        {shown.length === 0 ? (
          <p className="m-0 text-[15px] leading-6 text-text-secondary">{text("inquiries.empty.tab")}</p>
        ) : (
          <List columns={["minmax(0,1.6fr)", "minmax(0,1fr)", "minmax(0,1fr)", "minmax(0,1.4fr)"]}>
            {shown.map((row) => (
              <InquiryListRow key={row.id} row={row} />
            ))}
          </List>
        )}
      </div>
    );
  }

  return (
    <PageShell title={text("inquiries.title")} primaryAction={create} tabs={<InquirySides active="fromMe" />} width="wide">
      <div data-page="inquiries">{body}</div>
    </PageShell>
  );
}

/** vandaag, morgen or over N dagen, for a date close by. */
function useWhen() {
  const text = useText();
  return (day: string) => {
    const days = Math.round((Date.parse(`${day}T12:00:00Z`) - Date.parse(`${today()}T12:00:00Z`)) / 86_400_000);
    return days === 0 ? text("inquiries.when.today") : days === 1 ? text("inquiries.when.tomorrow") : text("inquiries.when.days", { count: days });
  };
}

function InquiryListRow({ row }: { row: InquiryRow }) {
  const text = useText();
  const when = useWhen();
  const title =
    row.title ?? (row.from && row.to ? text("inquiries.row.untitled", { count: row.lines, from: formatDay(row.from), to: formatDay(row.to) }) : text("status.inquiry.draft"));
  const lapsed = lapsedOpen(row);
  const daysLeft = Math.round((Date.parse(`${row.feedbackBy}T12:00:00Z`) - Date.parse(`${today()}T12:00:00Z`)) / 86_400_000);
  const attention =
    row.state !== "sent"
      ? row.state === "draft"
        ? null
        : text(`status.inquiry.${row.state}` as const)
      : lapsed
        ? text("inquiries.row.lapsed")
        : row.toAssign > 0
          ? text("inquiries.row.toAssign", { count: row.toAssign })
          : daysLeft >= 0 && daysLeft <= 2
            ? text("inquiries.row.due", { when: when(row.feedbackBy) })
            : null;
  return (
    <ListRow
      href={row.state === "draft" ? href("inquiryEdit", { id: row.id }) : href("inquiry", { id: row.id })}
      primary={
        <span className="flex flex-col">
          <span className="font-medium">{title}</span>
          <span className="text-[14px] text-text-secondary">
            {row.sentAt
              ? text("inquiries.row.sent", { date: formatMomentDate(row.sentAt), until: formatDay(row.feedbackBy) })
              : text("inquiries.row.created", { date: formatMomentDate(row.createdAt) })}
          </span>
        </span>
      }
      secondary={[
        row.state === "draft" ? "" : text("inquiries.row.answers", { answered: row.answered, total: row.people }),
        row.state === "draft" ? "" : text("inquiries.row.places", { assigned: row.assigned, total: row.places }),
        attention ?? "",
      ]}
    />
  );
}
