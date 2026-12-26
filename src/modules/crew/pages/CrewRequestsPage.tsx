// J11 Aanvragen (step P.13a, ARCHITECTUUR 3.108): the inbox of crew requests of the supplier, for owner and planner,
// with how far each one is. Wat op je wacht only when something waits; the list as an accordion. Filters Open
// (default), Afgerond and Alles, by company and by period, kept in the address until you leave the page. Order by date
// only, never by size or value; no price and no dossier outcome. The route exists once Crew leveren was on
// (RequireCrewSupply); turned off, it stays readable with a line at the top.
import { useQueries, useQuery } from "@tanstack/react-query";
import { type ReactNode, useMemo } from "react";
import { useSearchParams } from "react-router";
import { type ActiveParty, useActiveParty } from "~/core/auth/activeParty";
import { hasPermission } from "~/core/auth/permissions";
import "~/core/i18n/crewSupply";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import {
  FilterBar,
  FilteredEmpty,
  splitPeriod,
  WaitingList,
} from "~/core/patterns";
import { href } from "~/core/routing/paths";
import { useListParams } from "~/core/routing/useListParams";
import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  InlineNotice,
  Skeleton,
  Tabs,
  tabPanelProps,
} from "~/core/ui";
import { RequestList } from "~/modules/crew/components/RequestList";
import { SupplyNotice } from "~/modules/crew/components/SupplyNotice";
import { fetchCrew } from "~/modules/crew/crewMembers";
import {
  crewSupplyKeys,
  fetchRequestDetail,
  fetchRequests,
  isOpen,
  type RequestRow,
  sortRequests,
} from "~/modules/crew/crewRequests";

const paramDefs = [
  { key: "bedrijf", kind: "select" },
  { key: "periode", kind: "period" },
] as const;

type View = "open" | "done" | "all";
const viewParam = "stand";

export default function CrewRequestsPage() {
  const text = useText();
  const party = useActiveParty();
  const ready = party.status === "ready" ? party.party : null;
  const orgId = ready?.orgId ?? null;
  const allowed = ready !== null && hasPermission(ready.role, "crew.supply");
  const requests = useQuery({
    queryKey: crewSupplyKeys.requests(orgId),
    queryFn: () => fetchRequests(orgId!),
    enabled: orgId !== null && allowed,
  });
  const crew = useQuery({
    queryKey: crewSupplyKeys.list(orgId),
    queryFn: () => fetchCrew(orgId!),
    enabled: orgId !== null && allowed,
  });
  const refresh = () => void requests.refetch();

  return (
    <div data-page="crew-requests">
      <PageShell
        title={text("crewRequests.title")}
        subtitle={text("crewRequests.lead")}
        primaryAction={null}
        width="wide"
      >
        {!allowed ? (
          <EmptyState title={text("common.error.notFound")} />
        ) : requests.isError ? (
          <ErrorState
            title={text("common.state.failed.title")}
            body={text("common.state.failed.body")}
            onRetry={refresh}
          />
        ) : !requests.data || !ready ? (
          <div aria-hidden="true" className="flex flex-col gap-3">
            <Skeleton shape="row" />
            <Skeleton shape="row" />
            <Skeleton shape="row" />
          </div>
        ) : (
          <Loaded
            party={ready}
            rows={requests.data}
            crewEmpty={crew.data ? crew.data.members.length === 0 : false}
            open={crew.data?.open ?? true}
          />
        )}
      </PageShell>
    </div>
  );
}

function Loaded({
  party,
  rows,
  crewEmpty,
  open,
}: {
  party: ActiveParty;
  rows: RequestRow[];
  crewEmpty: boolean;
  open: boolean;
}) {
  const text = useText();
  const [params, setParams] = useSearchParams();
  const list = useListParams(paramDefs);
  const view: View =
    params.get(viewParam) === "afgerond"
      ? "done"
      : params.get(viewParam) === "alles"
        ? "all"
        : "open";
  const setView = (next: string) =>
    setParams(
      (current) => {
        const p = new URLSearchParams(current);
        if (next === "open") p.delete(viewParam);
        else p.set(viewParam, next === "done" ? "afgerond" : "alles");
        return p;
      },
      { replace: true },
    );
  const supplies = party.canSupplyCrew === true;
  const owner = party.role === "owner";
  const sorted = useMemo(() => sortRequests(rows), [rows]);
  const clients = useMemo(
    () =>
      [
        ...new Map(rows.map((r) => [r.clientOrgId, r.clientName])).entries(),
      ].sort((a, b) => a[1].localeCompare(b[1], "nl")),
    [rows],
  );
  const period = splitPeriod(list.values.periode);
  const shown = sorted
    .filter((r) =>
      view === "open" ? isOpen(r) : view === "done" ? !isOpen(r) : true,
    )
    .filter(
      (r) => !list.values.bedrijf || r.clientOrgId === list.values.bedrijf,
    )
    .filter((r) => !period.from || (r.lastDay ?? "") >= period.from)
    .filter((r) => !period.to || (r.firstDay ?? "") <= period.to);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Button
          variant="ghost"
          href={`${href("networkSuppliers")}?tab=opdrachtgevers`}
        >
          {text("crewRequests.clientsLink")}
        </Button>
      </div>
      <SupplyNotice
        supplies={supplies}
        open={open}
        owner={owner}
        off="crewRequests.off"
        closed="crewRequests.closed"
      />
      {rows.length === 0 ? (
        <EmptyState
          title={text("crewRequests.empty.title")}
          body={text("crewRequests.empty.body")}
          action={
            <Button variant="primary" href={href("crew")}>
              {text("crewRequests.toCrew")}
            </Button>
          }
        />
      ) : (
        <>
          {crewEmpty && (
            <InlineNotice
              title={text("crewRequests.noCrew")}
              action={
                <Button variant="secondary" href={href("crew")}>
                  {text("crewRequests.toCrew")}
                </Button>
              }
            />
          )}
          <Waiting rows={sorted} />
          <Tabs
            active={view}
            onChange={setView}
            tabs={[
              { key: "open", label: text("crewRequests.filter.open") },
              { key: "done", label: text("crewRequests.filter.done") },
              { key: "all", label: text("crewRequests.filter.all") },
            ]}
          />
          <div {...tabPanelProps(view)} className="flex flex-col gap-4">
            <FilterBar
              filters={[
                {
                  key: "bedrijf",
                  kind: "select",
                  label: text("crewRequests.filter.client"),
                  allLabel: text("crewRequests.filter.client.all"),
                  options: clients.map(([value, label]) => ({ value, label })),
                },
                {
                  key: "periode",
                  kind: "period",
                  label: text("crewRequests.filter.period"),
                },
              ]}
              values={list.values}
              onChange={list.set}
              onReset={list.reset}
            />
            {/* An empty tab stands in the card where the list would be (redesign rule 10). */}
            {shown.length === 0 ? (
              list.active ? (
                <Card>
                  <FilteredEmpty onReset={list.reset} />
                </Card>
              ) : (
                <Card flush>
                  <p className="m-0 px-4 py-4 text-[14px] leading-[22px] text-text-secondary">
                    {text("common.state.filtered.title")}
                  </p>
                </Card>
              )
            ) : (
              <RequestList rows={shown} />
            )}
          </div>
        </>
      )}
    </div>
  );
}

/**
 * Wat op je wacht (J11 2): a new request, a changed shift, a crewlid who signed off, a zzp'er who declined, a slot
 * the company withdrew with a zzp'er on it. The names come from the detail of only those requests.
 */
function Waiting({ rows }: { rows: RequestRow[] }) {
  const text = useText();
  const needNames = rows.filter(
    (r) => r.waiting.signedOff || r.waiting.declined || r.waiting.cancelled,
  );
  const details = useQueries({
    queries: needNames.map((r) => ({
      queryKey: crewSupplyKeys.requestNames(r.id),
      queryFn: () => fetchRequestDetail(r.id),
    })),
  });
  const open = (id: string) => (
    <Button variant="secondary" size="sm" href={href("crewRequest", { id })}>
      {text("crewRequests.waiting.open")}
    </Button>
  );
  const items: Array<{ key: string; text: string; action: ReactNode }> = [];
  for (const r of rows) {
    const project = r.projectName;
    if (r.waiting.new)
      items.push({
        key: `${r.id}-new`,
        text: text("crewRequests.waiting.new", {
          orgName: r.clientName,
          project,
        }),
        action: open(r.id),
      });
    if (r.waiting.changed)
      items.push({
        key: `${r.id}-changed`,
        text: text("crewRequests.waiting.changed", {
          orgName: r.clientName,
          project,
        }),
        action: open(r.id),
      });
    const detail = details[needNames.indexOf(r)]?.data;
    if (!detail) continue;
    for (const shift of detail.shifts) {
      for (const slot of shift.slots) {
        if (slot.companyState === "signed_off" && r.waiting.signedOff)
          items.push({
            key: `${slot.id}-off`,
            text: text("crewRequests.waiting.signedOff", {
              name: slot.name ?? "",
              shift: shift.name,
              project,
            }),
            action: open(r.id),
          });
        if (slot.state === "open" && slot.lastBookingId && r.waiting.declined) {
          const name = slot.lastName ?? "";
          const said =
            slot.lastReason === "times"
              ? text("crewRequests.waiting.timesDeclined", {
                  name,
                  shift: shift.name,
                  project,
                })
              : slot.lastReason === "withdrew"
                ? text("crewRequests.waiting.withdrew", { name, project })
                : text("crewRequests.waiting.declined", { name, project });
          items.push({
            key: `${slot.id}-declined`,
            text: said,
            action: open(r.id),
          });
        }
        if (slot.state === "withdrawn" && slot.bookingId && r.waiting.cancelled)
          items.push({
            key: `${slot.id}-cancelled`,
            text: text("crewRequests.waiting.cancelled", {
              orgName: r.clientName,
              project,
              name: slot.name ?? "",
            }),
            action: open(r.id),
          });
      }
    }
  }
  return (
    <WaitingList title={text("crewRequests.waiting.title")} items={items} />
  );
}
