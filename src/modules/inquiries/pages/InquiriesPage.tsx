// E13 Uitvragen, /uitvragen (E13, ARCHITECTUUR 3.76): every inquiry of the company, in three tabs, with how
// far it is, as an accordion (ARCHITECTUUR 3.102). Closed: the title, when it was sent or made, and what asks for
// attention on the right: the date close by, or answers to assign. Open: the answers, the places and the way on. An
// inquiry whose date has passed with places still open goes on top, and stands open. Uitvraag maken asks the
// project first (P.11); it stands top right only, the empty card does not repeat it.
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
import {
  Accordion,
  AccordionCount,
  AccordionItem,
  Button,
  Card,
  DefinitionRow,
  EmptyState,
  ErrorState,
  Skeleton,
  Tabs,
} from "~/core/ui";
import { InquirySides } from "~/modules/inquiries/components/InquirySides";
import {
  type CompanyTab,
  companyTab,
  fetchDraftContext,
  fetchInquiries,
  type InquiryRow,
  lapsedOpen,
} from "~/modules/inquiries/inquiries";

const tabs: CompanyTab[] = ["draft", "running", "closed"];

export default function InquiriesPage() {
  const party = useActiveParty();
  if (party.status !== "ready") return <Skeleton shape="card" />;
  return <Inquiries party={party.party} />;
}

function Inquiries({ party }: { party: Parameters<typeof useHireState>[0] }) {
  const text = useText();
  const hire = useHireState(party);
  const list = useQuery({
    queryKey: ["inquiries", party.orgId],
    queryFn: () => fetchInquiries(party.orgId),
  });
  const [chosen, setChosen] = useState<CompanyTab | null>(null);
  // Empty: an empty network goes first (E13 5).
  const context = useQuery({
    queryKey: ["inquiryContext", party.orgId],
    queryFn: () => fetchDraftContext(party.orgId),
    enabled: list.data?.length === 0,
  });
  // Reading can always; a new inquiry asks the right to hire (E13 5, E00 2).
  const blocked =
    hire && !hire.canHire
      ? errorText({ code: "cannot_hire", reason: hire.reason })
      : null;
  const create =
    hire && !hire.canHire && hire.reason === "no_role"
      ? null
      : {
          label: text("inquiries.create"),
          href: href("inquiryNew"),
          disabled: !hire || !hire.canHire,
          disabledReason: blocked
            ? text(blocked.key, blocked.values)
            : undefined,
        };

  let body;
  if (list.isError) {
    body = (
      <ErrorState
        title={text("common.state.failed.title")}
        body={text("common.state.failed.body")}
        onRetry={() => void list.refetch()}
      />
    );
  } else if (list.isPending) {
    body = (
      <div aria-hidden="true" className="flex flex-col gap-3">
        <Skeleton shape="row" />
        <Skeleton shape="row" />
      </div>
    );
  } else if (list.data.length === 0) {
    const noNetwork = context.data?.people.length === 0;
    body = (
      <Card>
        <EmptyState
          title={text("inquiries.empty.title")}
          body={
            noNetwork
              ? text("inquiries.empty.noNetwork")
              : text("inquiries.empty.body.planning")
          }
          action={
            noNetwork ? (
              <Button href={href("network")}>
                {text("inquiries.toNetwork")}
              </Button>
            ) : undefined
          }
        />
      </Card>
    );
  } else {
    const all = list.data;
    const byTab = (tab: CompanyTab) => all.filter((r) => companyTab(r) === tab);
    const active =
      chosen ??
      (byTab("running").length > 0
        ? "running"
        : byTab("draft").length > 0
          ? "draft"
          : "closed");
    const shown = [...byTab(active)].sort(
      (a, b) => Number(lapsedOpen(b)) - Number(lapsedOpen(a)),
    );
    body = (
      <div className="flex flex-col gap-4">
        <Tabs
          // Under the tabs Aan mij and Van mij of a sole trader who hires, a second row of tabs is segmented.
          variant={
            party.kind === "sole_trader" && party.canHostProjects
              ? "segmented"
              : "line"
          }
          tabs={tabs.map((t) => ({
            key: t,
            label: text(`inquiries.tab.${t}` as const),
            count: byTab(t).length,
          }))}
          active={active}
          onChange={(k) => setChosen(k as CompanyTab)}
        />
        {shown.length === 0 ? (
          <Card flush>
            <p className="m-0 px-4 py-4 text-[14px] leading-[22px] text-text-secondary">
              {text("inquiries.empty.tab")}
            </p>
          </Card>
        ) : (
          <Accordion>
            {shown.map((row) => (
              <InquiryItem key={row.id} row={row} />
            ))}
          </Accordion>
        )}
      </div>
    );
  }

  return (
    <PageShell
      title={text("inquiries.title")}
      primaryAction={create}
      tabs={<InquirySides active="fromMe" />}
      width="wide"
    >
      <div data-page="inquiries">{body}</div>
    </PageShell>
  );
}

/** vandaag, morgen or over N dagen, for a date close by. */
function useWhen() {
  const text = useText();
  return (day: string) => {
    const days = Math.round(
      (Date.parse(`${day}T12:00:00Z`) - Date.parse(`${today()}T12:00:00Z`)) /
        86_400_000,
    );
    return days === 0
      ? text("inquiries.when.today")
      : days === 1
        ? text("inquiries.when.tomorrow")
        : text("inquiries.when.days", { count: days });
  };
}

function InquiryItem({ row }: { row: InquiryRow }) {
  const text = useText();
  const when = useWhen();
  const title =
    row.title ??
    (row.from && row.to
      ? text("inquiries.row.untitled", {
          count: row.lines,
          from: formatDay(row.from),
          to: formatDay(row.to),
        })
      : text("status.inquiry.draft"));
  const lapsed = lapsedOpen(row);
  const draft = row.state === "draft";
  const daysLeft = Math.round(
    (Date.parse(`${row.feedbackBy}T12:00:00Z`) -
      Date.parse(`${today()}T12:00:00Z`)) /
      86_400_000,
  );
  // What asks for attention: short on the right of the row, and in full in the open part when there is more to say.
  // The short words are not said again in the open part (redesign rules 9 and 10).
  const attention =
    row.state !== "sent"
      ? null
      : lapsed
        ? {
            short: text("inquiries.row.lapsed.short"),
            full: text("inquiries.row.lapsed"),
          }
        : row.toAssign > 0
          ? {
              short: text("inquiries.row.toAssign", { count: row.toAssign }),
              full: null,
            }
          : daysLeft >= 0 && daysLeft <= 2
            ? {
                short: text("inquiries.row.due", {
                  when: when(row.feedbackBy),
                }),
                full: null,
              }
            : null;
  // Closed and withdrawn say so on the right; a running one only when it asks for something.
  const aside =
    attention?.short ??
    (row.state === "closed" || row.state === "cancelled"
      ? text(`status.inquiry.${row.state}` as const)
      : null);
  return (
    <AccordionItem
      title={<span data-inquiry={row.id}>{title}</span>}
      meta={
        row.sentAt
          ? text("inquiries.row.sent", {
              date: formatMomentDate(row.sentAt),
              until: formatDay(row.feedbackBy),
            })
          : text("inquiries.row.created", {
              date: formatMomentDate(row.createdAt),
            })
      }
      aside={aside ? <AccordionCount>{aside}</AccordionCount> : undefined}
      defaultOpen={lapsed}
    >
      {attention?.full && (
        <p className="m-0 pt-2 pb-1 text-[14px] leading-[22px] text-text-primary">
          {attention.full}
        </p>
      )}
      {!draft && (
        <dl className="m-0">
          <DefinitionRow label={text("inquiries.row.label.answers")}>
            {text("inquiries.row.answers", {
              answered: row.answered,
              total: row.people,
            })}
          </DefinitionRow>
          <DefinitionRow label={text("inquiries.row.label.places")}>
            {text("inquiries.row.places", {
              assigned: row.assigned,
              total: row.places,
            })}
          </DefinitionRow>
        </dl>
      )}
      <div className="pt-3">
        <Button
          href={
            row.projectId
              ? `${href("projectAsk", { id: row.projectId })}?uitvraag=${row.id}`
              : draft
                ? href("inquiryEdit", { id: row.id })
                : href("inquiry", { id: row.id })
          }
        >
          {text(draft ? "inquiry.new.edit" : "inquiries.row.open")}
        </Button>
      </div>
    </AccordionItem>
  );
}
