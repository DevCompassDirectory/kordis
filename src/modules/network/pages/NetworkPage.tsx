// E10 Netwerk: the people a company works with (ARCHITECTUUR 3.64). Owner and planner see everyone and
// invite; a project lead sees only the people on his own projects, the database gives only those.
// Uitvragen came with 2.14, the agreements with 2.5. With a period chosen, each person gets a column: can be
// asked, or not available, never why (step 3.1, ARCHITECTUUR 3.82). Crew suppliers (P.12, E10 10) stand in the
// same list as a business: the name, the place, the word Crew-leverancier and the word of the agreement (J10),
// never a price; opening goes to the agreement in J10. Only owner and planner: supplier_overview gives a project
// lead nothing. Search and filters stand in a FilterBar and live in the address (COMPONENTS 4.12). Owner and planner
// mark a favourite with the star of a row and filter on Favorieten; a row says Heeft een notitie (E10 10, P.16). A
// project lead sees neither: connection_notes is only theirs.
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Link } from "react-router";
import { useActiveParty } from "~/core/auth/activeParty";
import { hasPermission } from "~/core/auth/permissions";
import { addDays } from "~/core/i18n/format";
import "~/core/i18n/crew";
import "~/core/i18n/network";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import {
  FilterBar,
  type FilterDef,
  FilteredEmpty,
  splitPeriod,
  toggleOn,
} from "~/core/patterns";
import { href } from "~/core/routing/paths";
import { useListParams } from "~/core/routing/useListParams";
import {
  Accordion,
  AccordionCount,
  AccordionItem,
  Card,
  EmptyState,
  ErrorState,
  InlineNotice,
  List,
  Skeleton,
} from "~/core/ui";
import { crewKeys, fetchSupplierOverview } from "~/modules/crew";
import { GroupDialog } from "~/modules/network/components/GroupDialog";
import { InviteDialog } from "~/modules/network/components/InviteDialog";
import { NetworkTabs } from "~/modules/network/components/NetworkTabs";
import {
  NetworkEndedRow,
  type NetworkLayout,
  NetworkRow,
  NetworkSupplierRow,
  networkColumns,
  networkHeader,
} from "~/modules/network/components/NetworkRow";
import { PendingInvites } from "~/modules/network/components/PendingInvites";
import {
  certificateChoices,
  filterNetwork,
  notSharing,
} from "~/modules/network/filter";
import { fetchAgreementStates } from "~/modules/network/agreements";
import {
  availableThroughout,
  fetchAvailability,
  fetchGroups,
  fetchNetwork,
  fetchNoteMarks,
  type NoteMark,
  rowName,
} from "~/modules/network/network";

/** The filters in the address: ?groep=, ?certificaat=, ?periode.van= and .tot=, ?leveranciers=1, ?favorieten=1. */
const paramDefs = [
  { key: "groep", kind: "select" },
  { key: "certificaat", kind: "select" },
  { key: "periode", kind: "period" },
  { key: "leveranciers", kind: "toggle" },
  { key: "favorieten", kind: "toggle" },
] as const;

export default function NetworkPage() {
  const text = useText();
  const party = useActiveParty();
  const orgId = party.status === "ready" ? party.party.orgId : null;
  const role = party.status === "ready" ? party.party.role : null;
  const network = useQuery({
    queryKey: ["network", orgId],
    queryFn: () => fetchNetwork(orgId!),
    enabled: orgId !== null,
  });
  const groups = useQuery({
    queryKey: ["networkGroups", orgId],
    queryFn: () => fetchGroups(orgId!),
    enabled: orgId !== null,
  });
  const agreements = useQuery({
    queryKey: ["agreementStates", orgId],
    queryFn: () => fetchAgreementStates(orgId!),
    enabled: orgId !== null,
  });
  const params = useListParams(paramDefs);
  const [inviting, setInviting] = useState(false);
  const [grouping, setGrouping] = useState(false);
  const manage = role !== null && hasPermission(role, "network.manage");
  const notes = useQuery({
    queryKey: ["networkNotes", orgId],
    queryFn: () => fetchNoteMarks(orgId!),
    enabled: orgId !== null && manage,
  });
  const onlyFavourites = manage && params.values.favorieten === toggleOn;
  const favourites = useMemo(
    () =>
      new Set(
        [...(notes.data ?? new Map<string, NoteMark>())]
          .filter(([, m]) => m.favourite)
          .map(([id]) => id),
      ),
    [notes.data],
  );
  const filter = {
    search: params.search,
    group: params.values.groep ?? null,
    certificate: params.values.certificaat ?? null,
    favourites: onlyFavourites ? favourites : null,
  };
  const crewAllowed =
    role !== null && hasPermission(role, "crew_agreement.manage");
  const suppliers = useQuery({
    queryKey: crewKeys.overview(orgId),
    queryFn: () => fetchSupplierOverview(orgId!),
    enabled: orgId !== null && crewAllowed,
  });
  const onlySuppliers = crewAllowed && params.values.leveranciers === toggleOn;
  // A supplier has no groups and no certificates: a filter on those leaves him out. The name filters him too.
  const supplierRows = useMemo(() => {
    if (filter.group || filter.certificate || onlyFavourites) return [];
    const query = filter.search.trim().toLowerCase();
    return (suppliers.data ?? []).filter(
      (r) =>
        r.side === "hiring_org" &&
        r.state === "active" &&
        (!query || r.name.toLowerCase().includes(query)),
    );
  }, [
    suppliers.data,
    filter.search,
    filter.group,
    filter.certificate,
    onlyFavourites,
  ]);
  const rows = useMemo(() => network.data ?? [], [network.data]);
  const list = filterNetwork(rows, filter);
  const choices = useMemo(() => certificateChoices(rows), [rows]);
  const pending = rows
    .filter((r) => r.state === "invited")
    .map((r) => ({
      id: r.id,
      initiatedBy: r.initiatedBy,
      name: rowName(r),
      email: r.inviteEmail,
      createdAt: r.createdAt,
    }));
  const ended = rows.filter((r) => r.state === "ended");
  const active = rows.filter((r) => r.state === "active");
  // A period counts once both days are there, in order, and at most a year apart (network_availability).
  const period = splitPeriod(params.values.periode);
  const chosen =
    period.from &&
    period.to &&
    period.to >= period.from &&
    period.to <= addDays(period.from, 366)
      ? { from: period.from, to: period.to }
      : null;
  const availability = useQuery({
    queryKey: [
      "networkAvailability",
      orgId,
      chosen?.from,
      chosen?.to,
      active.map((r) => r.id).join(),
    ],
    queryFn: () =>
      fetchAvailability(
        active.map((r) => r.id),
        chosen!.from,
        chosen!.to,
      ),
    enabled: chosen !== null && active.length > 0,
  });
  const refresh = () => void network.refetch();
  const allSuppliers = (suppliers.data ?? []).filter(
    (r) => r.side === "hiring_org" && r.state === "active",
  );
  const nothing =
    active.length === 0 &&
    allSuppliers.length === 0 &&
    !(crewAllowed && suppliers.isPending);

  const defs: FilterDef[] = [
    ...((groups.data ?? []).length > 0
      ? [
          {
            key: "groep",
            kind: "select" as const,
            label: text("network.filter.group"),
            allLabel: text("network.filter.all"),
            options: (groups.data ?? []).map((g) => ({
              value: g.id,
              label: g.name,
            })),
          },
        ]
      : []),
    ...(choices.length > 0
      ? [
          {
            key: "certificaat",
            kind: "select" as const,
            label: text("network.filter.certificate"),
            allLabel: text("network.filter.anyCertificate"),
            options: choices.map((c) => ({ value: c.key, label: c.name })),
          },
        ]
      : []),
    {
      key: "periode",
      kind: "period",
      label: text("network.filter.period"),
    },
    ...(manage
      ? [
          {
            key: "favorieten",
            kind: "toggle" as const,
            label: text("network.filter.favorites"),
          },
        ]
      : []),
    ...(crewAllowed
      ? [
          {
            key: "leveranciers",
            kind: "toggle" as const,
            label: text("network.filter.suppliers"),
          },
        ]
      : []),
  ];

  const people = onlySuppliers ? [] : list;
  const shown = people.length + supplierRows.length;
  const columns = {
    agreements: manage || crewAllowed,
    groups: (groups.data ?? []).length > 0,
    period: chosen !== null && people.length > 0,
    favourites: manage && orgId !== null,
  };
  const layout: NetworkLayout = columns;

  return (
    <div data-page="network">
      <PageShell
        title={text("network.title")}
        primaryAction={
          manage
            ? {
                label: text("network.invite"),
                onClick: () => setInviting(true),
              }
            : null
        }
        secondaryAction={
          manage
            ? {
                label: text("network.group.add"),
                onClick: () => setGrouping(true),
              }
            : undefined
        }
        width="wide"
        tabs={<NetworkTabs />}
        notice={
          role === "project_lead" ? (
            <InlineNotice title={text("network.lead.note")} />
          ) : undefined
        }
      >
        {network.isError ? (
          <ErrorState
            title={text("common.state.failed.title")}
            body={text("common.state.failed.body")}
            onRetry={refresh}
          />
        ) : !network.data ? (
          <div aria-hidden="true" className="flex flex-col gap-3">
            <Skeleton shape="row" />
            <Skeleton shape="row" />
            <Skeleton shape="row" />
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {manage && orgId && (
              <PendingInvites
                side="hiring_org"
                orgId={orgId}
                items={pending}
                onChange={refresh}
              />
            )}
            {nothing ? (
              <Card>
                <EmptyState
                  title={text("network.empty.title")}
                  body={text("network.empty.body")}
                />
              </Card>
            ) : (
              <>
                <FilterBar
                  searchLabel={text("network.search")}
                  search={params.search}
                  onSearch={params.setSearch}
                  filters={defs}
                  values={params.values}
                  onChange={params.set}
                  onReset={params.reset}
                />
                {filter.certificate && notSharing(rows) > 0 && (
                  <InlineNotice
                    title={text("network.certificate.note", {
                      count: notSharing(rows),
                    })}
                  />
                )}
                {shown > 0 ? (
                  <div className="flex flex-col gap-2">
                    {/* What available means, as a quiet line right above the list, as on E12 (AvailabilityBlock). */}
                    {layout.period && (
                      <p className="m-0 text-[13px] leading-5 text-text-secondary">
                        {text("network.available.note")}
                      </p>
                    )}
                    <List
                      columns={networkColumns(layout)}
                      header={networkHeader(layout, text)}
                      stackBelow="lg"
                    >
                      {people.map((row) => (
                        <NetworkRow
                          key={row.id}
                          row={row}
                          groups={groups.data ?? []}
                          agreement={agreements.data?.get(row.id)}
                          available={
                            chosen
                              ? availableThroughout(
                                  availability.data?.get(row.id),
                                )
                              : undefined
                          }
                          layout={layout}
                          mark={notes.data?.get(row.id)}
                          favourite={orgId ? { orgId } : undefined}
                        />
                      ))}
                      {supplierRows.map((row) => (
                        <NetworkSupplierRow
                          key={row.id}
                          row={row}
                          layout={layout}
                        />
                      ))}
                    </List>
                  </div>
                ) : onlySuppliers && allSuppliers.length === 0 ? (
                  <Card>
                    <EmptyState
                      title={text("network.filter.suppliers")}
                      body={text("network.suppliers.empty")}
                      action={
                        <Link to={href("networkSuppliers")}>
                          {text("network.suppliers.empty.link")}
                        </Link>
                      }
                    />
                  </Card>
                ) : (
                  <Card>
                    <FilteredEmpty onReset={params.reset} />
                  </Card>
                )}
              </>
            )}
            {ended.length > 0 && (
              <Accordion separate>
                <AccordionItem
                  title={text("network.filter.earlier")}
                  aside={<AccordionCount>{ended.length}</AccordionCount>}
                  flush
                >
                  <List bare columns={["minmax(0,1fr)", "auto"]}>
                    {ended.map((row) => (
                      <NetworkEndedRow key={row.id} row={row} />
                    ))}
                  </List>
                </AccordionItem>
              </Accordion>
            )}
          </div>
        )}
      </PageShell>
      {orgId && (
        <InviteDialog
          orgId={orgId}
          side="hiring_org"
          open={inviting}
          onClose={() => setInviting(false)}
          onInvited={refresh}
        />
      )}
      {orgId && (
        <GroupDialog
          orgId={orgId}
          open={grouping}
          onClose={() => setGrouping(false)}
          onSaved={() => void groups.refetch()}
        />
      )}
    </div>
  );
}
