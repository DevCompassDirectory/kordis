// Wie (J2 4): who goes on the chosen places, in four tabs. Eigen mensen go on at once, without an invitation and
// without a dossier (PL-5). Netwerk opens Persoon inhuren with the shifts, or adds them to a job he already has
// on the project. Uitvraag opens the panel Uitvraag with the chosen places as lines (P.11). Crew aanvragen opens
// the panel Crew aanvragen (P.13a), or without a crew supplier says so with the link to J10; a project lead does
// not get the tab (E00 open point 2). Per person what the planner needs to choose, and the filters; the list
// stays by name. Kordis puts nobody on top (J2 8).
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useText } from "~/core/i18n/useText";
import { CertificateFlag, RoleLabels } from "~/core/patterns";
import { href } from "~/core/routing/paths";
import type { TextKey } from "~/core/i18n/resources";
import { Button, Checkbox, EmptyState, ErrorState, Field, Modal, Skeleton, Tabs, tabPanelProps, TextInput } from "~/core/ui";
import {
  type Availability,
  type CandidateFilters,
  type CertificateState,
  crewSuppliersKey,
  fetchCandidates,
  fetchCrewSuppliers,
  filterCandidates,
  type NetworkCandidate,
  type Slot,
  type StaffCandidate,
} from "~/modules/projects/team";

export interface WhoPanelProps {
  open: boolean;
  projectId: string;
  slots: Slot[];
  /** Vervanger kiezen: the filters stand on (J2 4). */
  replace?: boolean;
  onClose: () => void;
  onStaff: (person: StaffCandidate) => Promise<void>;
  onNetwork: (person: NetworkCandidate) => Promise<void>;
  /** Uitvraag maken with the chosen places (P.11). Absent: he may not ask. */
  onInquiry?: () => void;
  /** Crew aanvragen (P.13a), for owner and planner. Absent: no tab. */
  crew?: { orgId: string; onRequest: () => void };
}

type TabKey = "staff" | "network" | "inquiry" | "crew";

const availabilityWord: Record<Availability, TextKey> = {
  can: "shift.availability.free",
  busy: "shift.availability.busy",
  unknown: "shift.availability.unknown",
};

function Certificates({ state }: { state: CertificateState }) {
  const text = useText();
  if (state === "ok") return <span className="text-[13px] leading-5 text-text-secondary">{text("team.who.certificates.ok")}</span>;
  if (state === "not_shared") return <CertificateFlag state="not_shared">{text("team.who.certificates.notShared")}</CertificateFlag>;
  return <CertificateFlag state="missing">{text("status.slot.missing")}</CertificateFlag>;
}

export function WhoPanel({ open, projectId, slots, replace = false, onClose, onStaff, onNetwork, onInquiry, crew }: WhoPanelProps) {
  const text = useText();
  const [tab, setTab] = useState<TabKey>("staff");
  const [filters, setFilters] = useState<CandidateFilters>({ search: "", role: replace, free: replace, certificates: replace });
  const [busy, setBusy] = useState<string | null>(null);
  const candidates = useQuery({
    queryKey: ["teamCandidates", projectId, slots.map((s) => `${s.shiftId}|${s.roleId}`).sort().join(",")],
    queryFn: () => fetchCandidates(projectId, slots),
    enabled: open && slots.length > 0,
  });
  const suppliers = useQuery({
    queryKey: crewSuppliersKey(crew?.orgId ?? ""),
    queryFn: () => fetchCrewSuppliers(crew!.orgId),
    enabled: open && tab === "crew" && crew !== undefined,
  });

  const run = async (key: string, work: () => Promise<void>) => {
    setBusy(key);
    try {
      await work();
    } finally {
      setBusy(null);
    }
  };

  const filterBar = (withRole: boolean) => (
    <div className="flex flex-col gap-2">
      <Field label={text("team.who.search")}>
        <TextInput name="who-search" autoComplete="off" value={filters.search} onChange={(search) => setFilters({ ...filters, search })} />
      </Field>
      <div className="flex flex-wrap gap-x-4 gap-y-1">
        {withRole && (
          <Checkbox name="who-role" checked={filters.role} onChange={(role) => setFilters({ ...filters, role })}>
            {text("team.who.filter.role")}
          </Checkbox>
        )}
        <Checkbox name="who-free" checked={filters.free} onChange={(free) => setFilters({ ...filters, free })}>
          {text("team.who.filter.free")}
        </Checkbox>
        <Checkbox name="who-certificates" checked={filters.certificates} onChange={(certificates) => setFilters({ ...filters, certificates })}>
          {text("team.who.filter.certificates")}
        </Checkbox>
      </div>
      <p className="m-0 text-[13px] leading-5 text-text-muted">{text("team.who.order")}</p>
    </div>
  );

  const body = () => {
    if (tab === "inquiry") {
      return (
        <div className="flex flex-col gap-3">
          <p className="m-0 text-[14px] leading-[22px] text-text-secondary">{text("team.who.inquiry.note")}</p>
          {onInquiry && (
            <div>
              <Button variant="primary" onClick={onInquiry}>
                {text("team.who.inquiry.start")}
              </Button>
            </div>
          )}
        </div>
      );
    }
    if (tab === "crew" && crew) {
      if (suppliers.isError) {
        return <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={() => void suppliers.refetch()} />;
      }
      if (!suppliers.data) return <Skeleton shape="card" />;
      if (suppliers.data.length === 0) {
        return (
          <div className="flex flex-col gap-3">
            <p className="m-0 text-[14px] leading-[22px] text-text-secondary">{text("team.crew.supplier.none")}</p>
            <div>
              <Button href={href("networkSuppliers")}>{text("team.crew.supplier.none.link")}</Button>
            </div>
          </div>
        );
      }
      return (
        <div>
          <Button variant="primary" onClick={crew.onRequest}>
            {text("team.crew.title")}
          </Button>
        </div>
      );
    }
    if (candidates.isError) {
      return <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={() => void candidates.refetch()} />;
    }
    if (!candidates.data) return <Skeleton shape="card" />;
    if (tab === "staff") {
      const all = candidates.data.staff;
      if (all.length === 0) {
        return (
          <EmptyState
            title={text("team.who.staff.empty")}
            action={<Button href={href("networkStaff")}>{text("team.who.staff.empty.link")}</Button>}
          />
        );
      }
      const list = filterCandidates(all, filters);
      return (
        <div className="flex flex-col gap-3">
          <p className="m-0 text-[14px] leading-[22px] text-text-secondary">{text("team.who.staff.note")}</p>
          {filterBar(true)}
          {list.length === 0 ? (
            <p className="m-0 text-[14px] leading-[22px] text-text-secondary">{text("common.state.filtered.title")}</p>
          ) : (
            <ul className="m-0 flex list-none flex-col divide-y divide-border-subtle p-0">
              {list.map((p) => (
                <li key={p.memberId} data-candidate={p.memberId} className="flex flex-wrap items-center justify-between gap-3 py-2">
                  <span className="flex flex-col gap-1">
                    <span className="text-[14px] leading-[22px] font-medium">{p.name}</span>
                    <RoleLabels roles={p.roles} />
                    <span className="flex flex-wrap gap-x-3">
                      <Certificates state={p.certificates} />
                      <span className="text-[13px] leading-5 text-text-secondary">
                        {text("team.who.availability")}: {text(availabilityWord[p.availability])}
                      </span>
                    </span>
                  </span>
                  <Button size="sm" loading={busy === p.memberId} disabled={busy !== null} onClick={() => void run(p.memberId, () => onStaff(p))}>
                    {text("team.who.staff.choose")}
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </div>
      );
    }
    const all = candidates.data.network;
    if (all.length === 0) return <EmptyState title={text("team.who.network.empty")} action={<Button href={href("network")}>{text("app.nav.network")}</Button>} />;
    const list = filterCandidates(all, filters);
    return (
      <div className="flex flex-col gap-3">
        <p className="m-0 text-[14px] leading-[22px] text-text-secondary">{text("team.who.network.note")}</p>
        {filterBar(false)}
        {list.length === 0 ? (
          <p className="m-0 text-[14px] leading-[22px] text-text-secondary">{text("common.state.filtered.title")}</p>
        ) : (
          <ul className="m-0 flex list-none flex-col divide-y divide-border-subtle p-0">
            {list.map((p) => (
              <li key={p.connectionId} data-candidate={p.connectionId} className="flex flex-wrap items-center justify-between gap-3 py-2">
                <span className="flex flex-col gap-1">
                  <span className="text-[14px] leading-[22px] font-medium">{p.name}</span>
                  {p.job?.state === "accepted" && (
                    <span className="text-[13px] leading-5 text-text-secondary">{text("team.who.network.hasJob", { name: p.name })}</span>
                  )}
                  <span className="flex flex-wrap gap-x-3">
                    <Certificates state={p.certificates} />
                    <span className="text-[13px] leading-5 text-text-secondary">
                      {text("team.who.availability")}: {text(availabilityWord[p.availability])}
                    </span>
                  </span>
                </span>
                <Button
                  size="sm"
                  loading={busy === p.connectionId}
                  disabled={busy !== null || p.job?.state === "sent"}
                  onClick={() => void run(p.connectionId, () => onNetwork(p))}
                >
                  {text("team.who.network.choose")}
                </Button>
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  };

  return (
    <Modal open={open} onClose={onClose} title={text("team.who.title")} wide>
      <div className="flex flex-col gap-4">
        <p className="m-0 text-[14px] leading-5 font-medium">{text("team.select.count", { count: slots.length })}</p>
        <Tabs
          tabs={[
            { key: "staff", label: text("team.who.tab.staff") },
            { key: "network", label: text("team.who.tab.network") },
            { key: "inquiry", label: text("team.who.tab.inquiry") },
            ...(crew ? [{ key: "crew", label: text("team.who.tab.crew") }] : []),
          ]}
          active={tab}
          onChange={(key) => setTab(key as TabKey)}
        />
        <div {...tabPanelProps(tab)}>{body()}</div>
      </div>
    </Modal>
  );
}
