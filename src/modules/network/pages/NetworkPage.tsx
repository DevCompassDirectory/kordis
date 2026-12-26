// E10 Netwerk: the people a company works with (ARCHITECTUUR 3.64). Owner and planner see everyone and
// invite; a project lead sees only the people on his own projects, the database gives only those.
// Uitvragen came with 2.14, the agreements with 2.5. With a period chosen, each person gets a column: can be
// asked, or not available, never why (step 3.1, ARCHITECTUUR 3.82). Crew suppliers (P.12, E10 9) stand in the list as
// a business: the name, the place, the word Crew-leverancier and the word of the agreement (J10), never a price;
// opening goes to the agreement in J10. Only owner and planner: supplier_overview gives a project lead nothing.
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Link } from "react-router";
import { useActiveParty } from "~/core/auth/activeParty";
import { hasPermission } from "~/core/auth/permissions";
import { addDays, formatMomentDate } from "~/core/i18n/format";
import "~/core/i18n/crew";
import "~/core/i18n/network";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { href } from "~/core/routing/paths";
import { Button, Checkbox, DateInput, Disclosure, EmptyState, ErrorState, Field, InlineNotice, List, ListRow, Select, Skeleton, TextInput } from "~/core/ui";
import { agreementWordText, crewKeys, fetchSupplierOverview, type SupplierRow } from "~/modules/crew";
import { GroupDialog } from "~/modules/network/components/GroupDialog";
import { InviteDialog } from "~/modules/network/components/InviteDialog";
import { NetworkTabs } from "~/modules/network/components/NetworkTabs";
import { NetworkRow } from "~/modules/network/components/NetworkRow";
import { PendingInvites } from "~/modules/network/components/PendingInvites";
import { certificateChoices, filterNetwork, noFilter, notSharing } from "~/modules/network/filter";
import { fetchAgreementStates } from "~/modules/network/agreements";
import { availableThroughout, fetchAvailability, fetchGroups, fetchNetwork, rowName } from "~/modules/network/network";

export default function NetworkPage() {
  const text = useText();
  const party = useActiveParty();
  const orgId = party.status === "ready" ? party.party.orgId : null;
  const role = party.status === "ready" ? party.party.role : null;
  const network = useQuery({ queryKey: ["network", orgId], queryFn: () => fetchNetwork(orgId!), enabled: orgId !== null });
  const groups = useQuery({ queryKey: ["networkGroups", orgId], queryFn: () => fetchGroups(orgId!), enabled: orgId !== null });
  const agreements = useQuery({ queryKey: ["agreementStates", orgId], queryFn: () => fetchAgreementStates(orgId!), enabled: orgId !== null });
  const [filter, setFilter] = useState(noFilter);
  const [inviting, setInviting] = useState(false);
  const [grouping, setGrouping] = useState(false);
  const manage = role !== null && hasPermission(role, "network.manage");
  const crewAllowed = role !== null && hasPermission(role, "crew_agreement.manage");
  const suppliers = useQuery({ queryKey: crewKeys.overview(orgId), queryFn: () => fetchSupplierOverview(orgId!), enabled: orgId !== null && crewAllowed });
  const [onlySuppliers, setOnlySuppliers] = useState(false);
  const supplierRows = useMemo(() => {
    const query = filter.search.trim().toLowerCase();
    return (suppliers.data ?? []).filter((r) => r.side === "hiring_org" && r.state === "active" && (!query || r.name.toLowerCase().includes(query)));
  }, [suppliers.data, filter.search]);
  const rows = useMemo(() => network.data ?? [], [network.data]);
  const list = useMemo(() => filterNetwork(rows, filter), [rows, filter]);
  const choices = useMemo(() => certificateChoices(rows), [rows]);
  const pending = rows
    .filter((r) => r.state === "invited")
    .map((r) => ({ id: r.id, initiatedBy: r.initiatedBy, name: rowName(r), email: r.inviteEmail, createdAt: r.createdAt }));
  const ended = rows.filter((r) => r.state === "ended");
  const active = rows.filter((r) => r.state === "active");
  const filtered = filter.search.trim() !== "" || filter.group !== null || filter.certificate !== null;
  // A period counts once both days are there, in order, and at most a year apart (network_availability).
  const [period, setPeriod] = useState<{ from: string | null; to: string | null }>({ from: null, to: null });
  const chosen = period.from && period.to && period.to >= period.from && period.to <= addDays(period.from, 366) ? { from: period.from, to: period.to } : null;
  const availability = useQuery({
    queryKey: ["networkAvailability", orgId, chosen?.from, chosen?.to, active.map((r) => r.id).join()],
    queryFn: () => fetchAvailability(active.map((r) => r.id), chosen!.from, chosen!.to),
    enabled: chosen !== null && active.length > 0,
  });
  const refresh = () => void network.refetch();

  return (
    <div data-page="network">
      <PageShell
        title={text("network.title")}
        primaryAction={manage ? { label: text("network.invite"), onClick: () => setInviting(true) } : null}
        secondaryAction={manage ? { label: text("network.group.add"), onClick: () => setGrouping(true) } : undefined}
        width="wide"
        tabs={<NetworkTabs />}
      >
        {network.isError ? (
          <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={refresh} />
        ) : !network.data ? (
          <div aria-hidden="true" className="flex flex-col gap-3">
            <Skeleton shape="row" />
            <Skeleton shape="row" />
            <Skeleton shape="row" />
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {role === "project_lead" && <InlineNotice title={text("network.lead.note")} />}
            {manage && orgId && <PendingInvites side="hiring_org" orgId={orgId} items={pending} onChange={refresh} />}
            {crewAllowed && (
              <Checkbox name="only-suppliers" checked={onlySuppliers} onChange={setOnlySuppliers}>
                {text("network.filter.suppliers")}
              </Checkbox>
            )}
            {onlySuppliers ? (
              <Suppliers rows={supplierRows} />
            ) : active.length === 0 ? (
              <EmptyState title={text("network.empty.title")} body={text("network.empty.body")} />
            ) : (
              <div className="flex flex-col gap-5">
                <div className="flex flex-wrap items-end gap-4">
                  <Field label={text("network.search")}>
                    <TextInput name="search" autoComplete="off" value={filter.search} onChange={(search) => setFilter({ ...filter, search })} />
                  </Field>
                  {(groups.data ?? []).length > 0 && (
                    <Field label={text("network.filter.group")}>
                      <Select
                        name="group"
                        value={filter.group}
                        onChange={(group) => setFilter({ ...filter, group })}
                        options={[{ value: null as string | null, label: text("network.filter.all") }, ...(groups.data ?? []).map((g) => ({ value: g.id as string | null, label: g.name }))]}
                      />
                    </Field>
                  )}
                  {choices.length > 0 && (
                    <Field label={text("network.filter.certificate")}>
                      <Select
                        name="certificate"
                        value={filter.certificate}
                        onChange={(certificate) => setFilter({ ...filter, certificate })}
                        options={[{ value: null as string | null, label: text("network.filter.anyCertificate") }, ...choices.map((c) => ({ value: c.key as string | null, label: c.name }))]}
                      />
                    </Field>
                  )}
                  <fieldset className="m-0 flex min-w-0 flex-col gap-1.5 border-0 p-0">
                    <legend className="mb-1.5 p-0 text-[13px] leading-5 font-medium">{text("network.filter.period")}</legend>
                    <div className="flex flex-col gap-3 sm:flex-row">
                      <Field label={text("common.filter.from")}>
                        <DateInput name="period-from" value={period.from} onChange={(from) => setPeriod({ ...period, from })} />
                      </Field>
                      <Field label={text("common.filter.to")}>
                        <DateInput name="period-to" value={period.to} onChange={(to) => setPeriod({ ...period, to })} min={period.from ?? undefined} />
                      </Field>
                    </div>
                  </fieldset>
                </div>
                {chosen && <InlineNotice title={text("network.available.note")} />}
                {filter.certificate && notSharing(rows) > 0 && <InlineNotice title={text("network.certificate.note", { count: notSharing(rows) })} />}
                {list.length === 0 ? (
                  filtered ? (
                    <EmptyState
                      title={text("network.filtered.empty")}
                      action={<Button onClick={() => setFilter(noFilter)}>{text("common.state.filtered.reset")}</Button>}
                    />
                  ) : null
                ) : (
                  <List columns={["minmax(0,1fr)", "auto", "auto", "auto", "auto", "auto", ...(chosen ? ["auto"] : [])]}>
                    {list.map((row) => (
                      <NetworkRow
                        key={row.id}
                        row={row}
                        groups={groups.data ?? []}
                        agreement={agreements.data?.get(row.id)}
                        available={chosen ? availableThroughout(availability.data?.get(row.id)) : undefined}
                      />
                    ))}
                  </List>
                )}
              </div>
            )}
            {!onlySuppliers && supplierRows.length > 0 && <Suppliers rows={supplierRows} />}
            {ended.length > 0 && (
              <Disclosure summary={text("network.filter.earlier")}>
                <List columns={["minmax(0,1fr)", "auto"]}>
                  {ended.map((row) => (
                    <ListRow
                      key={row.id}
                      href={href("networkPerson", { id: row.id })}
                      primary={rowName(row)}
                      secondary={[row.endedAt ? formatMomentDate(row.endedAt) : ""]}
                    />
                  ))}
                </List>
              </Disclosure>
            )}
          </div>
        )}
      </PageShell>
      {orgId && <InviteDialog orgId={orgId} side="hiring_org" open={inviting} onClose={() => setInviting(false)} onInvited={refresh} />}
      {orgId && <GroupDialog orgId={orgId} open={grouping} onClose={() => setGrouping(false)} onSaved={() => void groups.refetch()} />}
    </div>
  );
}

/** The crew suppliers of the company as businesses (E10 9): opening goes to the agreement in J10. */
function Suppliers({ rows }: { rows: SupplierRow[] }) {
  const text = useText();
  if (rows.length === 0) {
    return (
      <EmptyState
        title={text("network.filter.suppliers")}
        body={text("network.suppliers.empty")}
        action={<Link to={href("networkSuppliers")}>{text("network.suppliers.empty.link")}</Link>}
      />
    );
  }
  return (
    <List columns={["minmax(0,1fr)", "auto", "auto", "auto"]}>
      {rows.map((row) => (
        <ListRow
          key={row.id}
          stackOnPhone
          href={"id" in row.agreement ? `${href("networkSuppliers")}?afspraak=${row.agreement.id}` : href("networkSuppliers")}
          primary={<span data-supplier={row.id}>{row.name}</span>}
          secondary={[row.city ?? "", text("network.row.supplier"), agreementWordText(row.agreement, row.name, text)]}
        />
      ))}
    </List>
  );
}
