// Wie (J2 4): who goes on the chosen places, in four tabs. Eigen mensen go on at once, without an invitation and
// without a dossier (PL-5). Netwerk opens Persoon inhuren with the shifts, or adds them to a job he already has
// on the project. Uitvraag opens the panel Uitvraag with the chosen places as lines (P.11). Crew aanvragen opens
// the panel Crew aanvragen (P.13a), or without a crew supplier says so with the link to J10; a project lead does
// not get the tab (E00 open point 2). Per person what the planner needs to choose, and the filters; the list
// stays by name. Kordis puts nobody on top (J2 8).
import { useQuery } from "@tanstack/react-query";
import { type ReactNode, useState } from "react";
import { useText } from "~/core/i18n/useText";
import { CertificateFlag, RoleLabels } from "~/core/patterns";
import { href } from "~/core/routing/paths";
import type { TextKey } from "~/core/i18n/resources";
import {
  Avatar,
  Button,
  Checkbox,
  EmptyState,
  ErrorState,
  Field,
  List,
  ListRow,
  SidePanel,
  Skeleton,
  Tabs,
  tabPanelProps,
  TextInput,
} from "~/core/ui";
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
  if (state === "ok")
    return (
      <span className="text-[13px] leading-5 text-text-secondary">
        {text("team.who.certificates.ok")}
      </span>
    );
  if (state === "not_shared")
    return (
      <CertificateFlag state="not_shared">
        {text("team.who.certificates.notShared")}
      </CertificateFlag>
    );
  return (
    <CertificateFlag state="missing">
      {text("status.slot.missing")}
    </CertificateFlag>
  );
}

/** Who, and the button on the right of his row (rule 3). */
const candidateColumns = ["minmax(0,1fr)", "auto"] as const;

/**
 * The name, one quiet line with what he does or already has here (12/18 muted, as in Wie kan er nog), and then
 * whether his certificates hold and whether he can, in the size of the certificate flag, so that line is even.
 */
function CandidateWho({
  id,
  name,
  detail,
  certificates,
  availability,
}: {
  id: string;
  name: string;
  detail: ReactNode;
  certificates: CertificateState;
  availability: Availability;
}) {
  const text = useText();
  return (
    <div data-candidate={id} className="flex min-w-0 flex-col gap-0.5">
      <span className="text-[14px] leading-5 font-medium">{name}</span>
      {detail && (
        <div className="text-[12px] leading-[18px] font-normal text-text-muted">
          {detail}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-normal">
        <Certificates state={certificates} />
        <span className="text-[13px] leading-5 text-text-secondary">
          {text("team.who.availability")}:{" "}
          {text(availabilityWord[availability])}
        </span>
      </div>
    </div>
  );
}

export function WhoPanel({
  open,
  projectId,
  slots,
  replace = false,
  onClose,
  onStaff,
  onNetwork,
  onInquiry,
  crew,
}: WhoPanelProps) {
  const text = useText();
  const [tab, setTab] = useState<TabKey>("staff");
  const [filters, setFilters] = useState<CandidateFilters>({
    search: "",
    role: replace,
    free: replace,
    certificates: replace,
  });
  const [busy, setBusy] = useState<string | null>(null);
  const candidates = useQuery({
    queryKey: [
      "teamCandidates",
      projectId,
      slots
        .map((s) => `${s.shiftId}|${s.roleId}`)
        .sort()
        .join(","),
    ],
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
        <TextInput
          name="who-search"
          autoComplete="off"
          value={filters.search}
          onChange={(search) => setFilters({ ...filters, search })}
        />
      </Field>
      <div className="flex flex-wrap gap-x-4 gap-y-1">
        {withRole && (
          <Checkbox
            name="who-role"
            checked={filters.role}
            onChange={(role) => setFilters({ ...filters, role })}
          >
            {text("team.who.filter.role")}
          </Checkbox>
        )}
        <Checkbox
          name="who-free"
          checked={filters.free}
          onChange={(free) => setFilters({ ...filters, free })}
        >
          {text("team.who.filter.free")}
        </Checkbox>
        <Checkbox
          name="who-certificates"
          checked={filters.certificates}
          onChange={(certificates) => setFilters({ ...filters, certificates })}
        >
          {text("team.who.filter.certificates")}
        </Checkbox>
      </div>
      <p className="m-0 text-[13px] leading-5 text-text-muted">
        {text("team.who.order")}
      </p>
    </div>
  );

  const body = () => {
    if (tab === "inquiry") {
      return (
        <div className="flex flex-col gap-3">
          <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
            {text("team.who.inquiry.note")}
          </p>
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
        return (
          <ErrorState
            title={text("common.state.failed.title")}
            body={text("common.state.failed.body")}
            onRetry={() => void suppliers.refetch()}
          />
        );
      }
      if (!suppliers.data) return <Skeleton shape="card" />;
      if (suppliers.data.length === 0) {
        return (
          <div className="flex flex-col gap-3">
            <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
              {text("team.crew.supplier.none")}
            </p>
            <div>
              <Button href={href("networkSuppliers")}>
                {text("team.crew.supplier.none.link")}
              </Button>
            </div>
          </div>
        );
      }
      return (
        <div className="flex flex-col gap-3">
          <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
            {text("team.who.crew.note")}
          </p>
          <div>
            <Button variant="primary" onClick={crew.onRequest}>
              {text("team.crew.title")}
            </Button>
          </div>
        </div>
      );
    }
    if (candidates.isError) {
      return (
        <ErrorState
          title={text("common.state.failed.title")}
          body={text("common.state.failed.body")}
          onRetry={() => void candidates.refetch()}
        />
      );
    }
    if (!candidates.data) return <Skeleton shape="card" />;
    if (tab === "staff") {
      const all = candidates.data.staff;
      if (all.length === 0) {
        return (
          <EmptyState
            title={text("team.who.staff.empty")}
            action={
              <Button href={href("networkStaff")}>
                {text("team.who.staff.empty.link")}
              </Button>
            }
          />
        );
      }
      const list = filterCandidates(all, filters);
      return (
        <div className="flex flex-col gap-3">
          <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
            {text("team.who.staff.note")}
          </p>
          {filterBar(true)}
          {list.length === 0 ? (
            <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
              {text("common.state.filtered.title")}
            </p>
          ) : (
            <List columns={candidateColumns}>
              {list.map((p) => (
                <ListRow
                  key={p.memberId}
                  lead={<Avatar name={p.name} size="md" tone="pink" />}
                  primary={
                    <CandidateWho
                      id={p.memberId}
                      name={p.name}
                      detail={<RoleLabels roles={p.roles} />}
                      certificates={p.certificates}
                      availability={p.availability}
                    />
                  }
                  trailing={
                    <Button
                      size="sm"
                      loading={busy === p.memberId}
                      disabled={busy !== null}
                      onClick={() => void run(p.memberId, () => onStaff(p))}
                    >
                      {text("team.who.staff.choose")}
                    </Button>
                  }
                />
              ))}
            </List>
          )}
        </div>
      );
    }
    const all = candidates.data.network;
    if (all.length === 0)
      return (
        <EmptyState
          title={text("team.who.network.empty")}
          action={
            <Button href={href("network")}>{text("app.nav.network")}</Button>
          }
        />
      );
    const list = filterCandidates(all, filters);
    return (
      <div className="flex flex-col gap-3">
        <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
          {text("team.who.network.note")}
        </p>
        {filterBar(false)}
        {list.length === 0 ? (
          <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
            {text("common.state.filtered.title")}
          </p>
        ) : (
          <List columns={candidateColumns}>
            {list.map((p) => (
              <ListRow
                key={p.connectionId}
                lead={<Avatar name={p.name} size="md" tone="sky" />}
                primary={
                  <CandidateWho
                    id={p.connectionId}
                    name={p.name}
                    detail={
                      p.job?.state === "accepted"
                        ? text("team.who.network.hasJob")
                        : null
                    }
                    certificates={p.certificates}
                    availability={p.availability}
                  />
                }
                trailing={
                  <Button
                    size="sm"
                    loading={busy === p.connectionId}
                    disabled={busy !== null || p.job?.state === "sent"}
                    onClick={() => void run(p.connectionId, () => onNetwork(p))}
                  >
                    {text("team.who.network.choose")}
                  </Button>
                }
              />
            ))}
          </List>
        )}
      </div>
    );
  };

  return (
    <SidePanel
      open={open}
      onClose={onClose}
      title={text("team.who.title")}
      wide
    >
      <div className="flex flex-col gap-4">
        <p className="m-0 text-[14px] leading-5 font-medium">
          {text("team.select.count", { count: slots.length })}
        </p>
        <Tabs
          tabs={[
            { key: "staff", label: text("team.who.tab.staff") },
            { key: "network", label: text("team.who.tab.network") },
            // Uitvraag only where an inquiry can start; in Inplannen asking is step 2, Uitvragen (P.24).
            ...(onInquiry
              ? [{ key: "inquiry", label: text("team.who.tab.inquiry") }]
              : []),
            ...(crew
              ? [{ key: "crew", label: text("team.who.tab.crew") }]
              : []),
          ]}
          active={tab}
          onChange={(key) => setTab(key as TabKey)}
        />
        <div {...tabPanelProps(tab)}>{body()}</div>
      </div>
    </SidePanel>
  );
}
