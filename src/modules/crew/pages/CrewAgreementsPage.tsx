// J10 Afspraken met crew-leveranciers (ARCHITECTUUR 3.103 and 3.107), a tab of Netwerk for owner and planner. Mijn
// leveranciers: the suppliers of the company with the agreement per role. With Crew leveren aan (H4) also Mijn
// opdrachtgevers: the companies that request from you. Without it there are no tabs. The open agreement is kept in
// the address (?afspraak=), the tab too (?tab=opdrachtgevers), so a notification or a mail lands on it. A project
// lead never gets here: no tab, and the database gives him nothing (supplier_overview, crew_agreement_detail).
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { type ActiveParty, useActiveParty } from "~/core/auth/activeParty";
import { useHireState, useMaybeHireState } from "~/core/auth/hire";
import { hasPermission } from "~/core/auth/permissions";
import "~/core/i18n/crew";
import "~/core/i18n/network";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { href } from "~/core/routing/paths";
import { Button, Disclosure, EmptyState, ErrorState, InlineNotice, Skeleton, Tabs, tabPanelProps } from "~/core/ui";
import { AddSupplierDialog } from "~/modules/crew/components/AddSupplierDialog";
import { AgreementPanel } from "~/modules/crew/components/AgreementPanel";
import { PendingClients } from "~/modules/crew/components/PendingClients";
import { SupplierList } from "~/modules/crew/components/SupplierList";
import { crewKeys, fetchSupplierOverview } from "~/modules/crew/crewAgreements";
import { NetworkTabs } from "~/modules/network";

export const clientsTab = "opdrachtgevers";

export default function CrewAgreementsPage() {
  const text = useText();
  const party = useActiveParty();
  const ready = party.status === "ready" ? party.party : null;
  const orgId = ready?.orgId ?? null;
  const role = ready?.role ?? null;
  const allowed = role !== null && hasPermission(role, "crew_agreement.manage");
  const overview = useQuery({ queryKey: crewKeys.overview(orgId), queryFn: () => fetchSupplierOverview(orgId!), enabled: orgId !== null && allowed });
  const [params, setParams] = useSearchParams();
  const [adding, setAdding] = useState(false);
  const rows = useMemo(() => overview.data ?? [], [overview.data]);
  const supplies = ready?.canSupplyCrew === true;
  const withClients = supplies || rows.some((r) => r.side === "supplier");
  const tab = withClients && params.get("tab") === clientsTab ? "clients" : "suppliers";
  const agreementId = params.get("afspraak");

  const choose = (next: { tab?: "suppliers" | "clients"; afspraak?: string | null }) => {
    const t = next.tab ?? tab;
    const a = next.afspraak === undefined ? agreementId : next.afspraak;
    setParams({ ...(t === "clients" ? { tab: clientsTab } : {}), ...(a ? { afspraak: a } : {}) }, { replace: true });
  };
  const refresh = () => void overview.refetch();
  // Adding a supplier is something new: only while the company can hire (J10 5 Na opzeggen); the notice says why not.
  const hire = useMaybeHireState(ready);
  const canAdd = allowed && tab === "suppliers" && hire?.canHire === true;

  return (
    <div data-page="crew-agreements">
      <PageShell
        title={text("network.title")}
        primaryAction={canAdd ? { label: text("crewAgreements.add"), onClick: () => setAdding(true) } : null}
        width="wide"
        tabs={<NetworkTabs />}
      >
        {!allowed ? (
          <EmptyState title={text("common.error.notFound")} />
        ) : overview.isError ? (
          <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={refresh} />
        ) : !overview.data || !ready ? (
          <div aria-hidden="true" className="flex flex-col gap-3">
            <Skeleton shape="row" />
            <Skeleton shape="row" />
            <Skeleton shape="row" />
          </div>
        ) : (
          <Loaded party={ready} rows={rows} withClients={withClients} tab={tab} agreementId={agreementId} choose={choose} onAdd={() => setAdding(true)} onChanged={refresh} />
        )}
      </PageShell>
      {orgId && allowed && <AddSupplierDialog orgId={orgId} open={adding} onClose={() => setAdding(false)} onAdded={refresh} />}
    </div>
  );
}

type Rows = Awaited<ReturnType<typeof fetchSupplierOverview>>;
type Choose = (next: { tab?: "suppliers" | "clients"; afspraak?: string | null }) => void;

function Loaded({
  party,
  rows,
  withClients,
  tab,
  agreementId,
  choose,
  onAdd,
  onChanged,
}: {
  party: ActiveParty;
  rows: Rows;
  withClients: boolean;
  tab: "suppliers" | "clients";
  agreementId: string | null;
  choose: Choose;
  onAdd: () => void;
  onChanged: () => void;
}) {
  const text = useText();
  const hire = useHireState(party);
  const supplies = party.canSupplyCrew === true;
  const owner = party.role === "owner";
  // Making something new: for the company can_hire, for the supplier also Crew leveren aan (crew_supply_open).
  const hiringOpen = hire?.canHire === true;
  return (
    <div className="flex flex-col gap-6">
      <h2 className="m-0 text-[18px] leading-7 font-semibold">{text("crewAgreements.title")}</h2>
      {withClients && (
        <Tabs
          active={tab}
          onChange={(key) => choose({ tab: key as "suppliers" | "clients", afspraak: null })}
          tabs={[
            { key: "suppliers", label: text("crewAgreements.tab.suppliers") },
            { key: "clients", label: text("crewAgreements.tab.clients") },
          ]}
        />
      )}
      <div {...(withClients ? tabPanelProps(tab) : {})} className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_420px]">
        <div className="flex min-w-0 flex-col gap-5">
          {tab === "suppliers" ? (
            <SuppliersTab orgId={party.orgId} open={hiringOpen} known={hire !== null} rows={rows} owner={owner} selected={agreementId} onOpen={(id) => choose({ afspraak: id })} onChanged={onChanged} onAdd={onAdd} />
          ) : (
            <ClientsTab orgId={party.orgId} supplies={supplies} open={supplies && hiringOpen} rows={rows} owner={owner} selected={agreementId} onOpen={(id) => choose({ afspraak: id })} onChanged={onChanged} />
          )}
        </div>
        {agreementId && (
          <AgreementPanel
            key={agreementId}
            agreementId={agreementId}
            orgId={party.orgId}
            open={tab === "suppliers" ? hiringOpen : supplies && hiringOpen}
            onOpen={(id) => choose({ afspraak: id })}
            onClose={() => choose({ afspraak: null })}
            onChanged={onChanged}
          />
        )}
      </div>
    </div>
  );
}

function SuppliersTab({
  orgId,
  open,
  known,
  rows,
  owner,
  selected,
  onOpen,
  onChanged,
  onAdd,
}: {
  orgId: string;
  open: boolean;
  /** Whether the state of the subscription is known yet. */
  known: boolean;
  rows: Rows;
  owner: boolean;
  selected: string | null;
  onOpen: (id: string) => void;
  onChanged: () => void;
  onAdd: () => void;
}) {
  const text = useText();
  const mine = rows.filter((r) => r.side === "hiring_org");
  const current = mine.filter((r) => r.state !== "ended");
  const earlier = mine.filter((r) => r.state === "ended");
  return (
    <>
      <p className="m-0 max-w-[640px] text-[15px] leading-6 text-text-secondary">{text("crewAgreements.lead")}</p>
      {known && !open && (
        <InlineNotice title={text("crewAgreements.closed")} action={owner ? <Link to={href("settingsModules")}>{text("common.error.cannotHire.link")}</Link> : undefined} />
      )}
      {current.length === 0 ? (
        <EmptyState
          title={text("crewAgreements.empty.title")}
          body={text("crewAgreements.empty.body")}
          action={
            open ? (
              <Button variant="primary" onClick={onAdd}>
                {text("crewAgreements.add")}
              </Button>
            ) : undefined
          }
        />
      ) : (
        <SupplierList rows={current} orgId={orgId} open={open} selected={selected} onOpenAgreement={onOpen} onChanged={onChanged} />
      )}
      {earlier.length > 0 && (
        <Disclosure summary={text("crewAgreements.filter.earlier")}>
          <div className="pt-3">
            <SupplierList rows={earlier} orgId={orgId} open={false} selected={selected} onOpenAgreement={onOpen} onChanged={onChanged} />
          </div>
        </Disclosure>
      )}
    </>
  );
}

function ClientsTab({
  orgId,
  supplies,
  open,
  rows,
  owner,
  selected,
  onOpen,
  onChanged,
}: {
  orgId: string;
  supplies: boolean;
  open: boolean;
  rows: Rows;
  owner: boolean;
  selected: string | null;
  onOpen: (id: string) => void;
  onChanged: () => void;
}) {
  const text = useText();
  const theirs = rows.filter((r) => r.side === "supplier");
  const pending = theirs.filter((r) => r.state === "invited");
  const active = theirs.filter((r) => r.state === "active");
  const earlier = theirs.filter((r) => r.state === "ended");
  return (
    <>
      <p className="m-0 max-w-[640px] text-[15px] leading-6 text-text-secondary">{text("crewAgreements.clients.lead")}</p>
      {!supplies && (
        <InlineNotice title={text("crewAgreements.clients.off")} action={owner ? <Link to={href("settingsModules")}>{text("common.error.cannotHire.link")}</Link> : undefined} />
      )}
      <PendingClients rows={pending} open={open} onChanged={onChanged} />
      {active.length === 0 && pending.length === 0 ? (
        <EmptyState title={text("crewAgreements.clients.empty.title")} body={text("crewAgreements.clients.empty.body")} />
      ) : (
        <SupplierList rows={active} orgId={orgId} open={open} selected={selected} onOpenAgreement={onOpen} onChanged={onChanged} />
      )}
      {earlier.length > 0 && (
        <Disclosure summary={text("crewAgreements.filter.earlier")}>
          <div className="pt-3">
            <SupplierList rows={earlier} orgId={orgId} open={false} selected={selected} onOpenAgreement={onOpen} onChanged={onChanged} />
          </div>
        </Disclosure>
      )}
    </>
  );
}
