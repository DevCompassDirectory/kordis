// J13 Mijn crew (step P.13a, ARCHITECTUUR 3.108): the people the supplier delivers, someone in service or a zzp'er
// from his network, with their roles. Search and filters by role, kind and type of certificate, kept in the address;
// under Certificaat how many are left out because they do not share their passport. The list on name as an accordion. The open invitations with Herinner and Intrekken. Crewlid toevoegen is the primary action while
// something new can be made. The tabs Crew and Beschikbaarheid (J15, P.13b). A zzp'er invited into the crew stands
// under the open invitations until he accepts.
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { fetchCertificateTypes } from "~/core/data/certificateTypes";
import { type ActiveParty, useActiveParty } from "~/core/auth/activeParty";
import { hasPermission } from "~/core/auth/permissions";
import { useSession } from "~/core/auth/session";
import "~/core/i18n/crewAsk";
import "~/core/i18n/crewSupply";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { FilterBar, FilteredEmpty } from "~/core/patterns";
import { useListParams } from "~/core/routing/useListParams";
import { Button, Card, EmptyState, ErrorState, Skeleton } from "~/core/ui";
import { AddCrewMember } from "~/modules/crew/components/AddCrewMember";
import { CrewList } from "~/modules/crew/components/CrewList";
import { CrewTabs } from "~/modules/crew/components/CrewTabs";
import { PendingInvitations } from "~/modules/crew/components/PendingInvitations";
import { SupplyNotice } from "~/modules/crew/components/SupplyNotice";
import {
  type CrewKind,
  type CrewOverview,
  fetchCrew,
  filterCrew,
  invitedWorker,
  notSharing,
} from "~/modules/crew/crewMembers";
import { crewSupplyKeys } from "~/modules/crew/crewRequests";

const paramDefs = [
  { key: "rol", kind: "select" },
  { key: "soort", kind: "select" },
  { key: "certificaat", kind: "select" },
] as const;

export default function CrewPage() {
  const text = useText();
  const party = useActiveParty();
  const session = useSession();
  const queryClient = useQueryClient();
  const ready = party.status === "ready" ? party.party : null;
  const orgId = ready?.orgId ?? null;
  const allowed = ready !== null && hasPermission(ready.role, "crew.supply");
  const crew = useQuery({
    queryKey: crewSupplyKeys.list(orgId),
    queryFn: () => fetchCrew(orgId!),
    enabled: orgId !== null && allowed,
  });
  const [adding, setAdding] = useState(false);
  const refresh = () =>
    void queryClient.invalidateQueries({
      queryKey: crewSupplyKeys.list(orgId),
    });
  const canAdd = allowed && crew.data?.open === true;
  const email = session.status === "signed_in" ? (session.email ?? null) : null;

  return (
    <div data-page="crew">
      <PageShell
        title={text("crew.title")}
        primaryAction={
          canAdd
            ? { label: text("crew.add"), onClick: () => setAdding(true) }
            : null
        }
        tabs={allowed ? <CrewTabs /> : undefined}
        width="wide"
      >
        {!allowed ? (
          <EmptyState title={text("common.error.notFound")} />
        ) : crew.isError ? (
          <ErrorState
            title={text("common.state.failed.title")}
            body={text("common.state.failed.body")}
            onRetry={refresh}
          />
        ) : !crew.data || !ready ? (
          <div aria-hidden="true" className="flex flex-col gap-3">
            <Skeleton shape="row" />
            <Skeleton shape="row" />
            <Skeleton shape="row" />
          </div>
        ) : (
          <Loaded
            party={ready}
            crew={crew.data}
            onAdd={() => setAdding(true)}
            onChanged={refresh}
          />
        )}
      </PageShell>
      {orgId && canAdd && (
        <AddCrewMember
          open={adding}
          orgId={orgId}
          ownEmail={email}
          onClose={() => setAdding(false)}
          onAdded={refresh}
        />
      )}
    </div>
  );
}

function Loaded({
  party,
  crew,
  onAdd,
  onChanged,
}: {
  party: ActiveParty;
  crew: CrewOverview;
  onAdd: () => void;
  onChanged: () => void;
}) {
  const text = useText();
  const list = useListParams(paramDefs);
  const types = useQuery({
    queryKey: ["certificateTypes"],
    queryFn: fetchCertificateTypes,
    staleTime: 60 * 60 * 1000,
  });
  const members = useMemo(
    () => crew.members.filter((m) => !invitedWorker(m)),
    [crew.members],
  );
  // The role filter from the listed crew only: a zzp'er who did not accept yet stands under the invitations.
  const roles = useMemo(
    () =>
      [
        ...new Map(
          members.flatMap((m) => m.roles).map((r) => [r.id, r.name]),
        ).entries(),
      ].sort((a, b) => a[1].localeCompare(b[1], "nl")),
    [members],
  );
  const invited = useMemo(
    () => crew.members.filter(invitedWorker),
    [crew.members],
  );
  const kind =
    list.values.soort === "employee" || list.values.soort === "worker"
      ? (list.values.soort as CrewKind)
      : null;
  const filters = {
    search: list.search,
    role: list.values.rol ?? null,
    kind,
    certificate: list.values.certificaat ?? null,
  };
  const shown = filterCrew(members, filters);
  const left = notSharing(members, filters);
  const empty = crew.members.length === 0 && crew.invitations.length === 0;

  return (
    <div className="flex flex-col gap-6">
      <SupplyNotice
        supplies={party.canSupplyCrew === true}
        open={crew.open}
        owner={party.role === "owner"}
        off="crew.off"
        closed="crew.closed"
      />
      {empty ? (
        <EmptyState
          title={text("crew.empty.title")}
          body={text("crew.empty.body")}
          action={
            crew.open ? (
              <Button variant="primary" onClick={onAdd}>
                {text("crew.add")}
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          <FilterBar
            searchLabel={text("crew.search")}
            search={list.search}
            onSearch={list.setSearch}
            filters={[
              {
                key: "rol",
                kind: "select",
                label: text("crew.filter.role"),
                allLabel: text("crew.filter.role.all"),
                options: roles.map(([value, label]) => ({ value, label })),
              },
              {
                key: "soort",
                kind: "select",
                label: text("crew.filter.kind"),
                allLabel: text("crew.filter.kind.all"),
                options: [
                  { value: "employee", label: text("crew.kind.employee") },
                  { value: "worker", label: text("crew.kind.worker") },
                ],
              },
              {
                key: "certificaat",
                kind: "select",
                label: text("crew.filter.certificate"),
                allLabel: text("crew.filter.certificate.all"),
                options: (types.data ?? [])
                  .filter((t) => t.key !== "other")
                  .map((t) => ({ value: t.key, label: t.name })),
              },
            ]}
            values={list.values}
            onChange={list.set}
            onReset={list.reset}
          />
          {left > 0 && (
            <p
              data-certificate-note=""
              className="m-0 text-[13px] leading-5 text-text-secondary"
            >
              {text("crew.filter.certificate.note", { count: left })}
            </p>
          )}
          {/* A filter that finds nobody says so in the card where the list would be (redesign rule 10). */}
          {shown.length === 0 ? (
            list.active ? (
              <Card>
                <FilteredEmpty onReset={list.reset} />
              </Card>
            ) : null
          ) : (
            <CrewList rows={shown} />
          )}
          {shown.some((m) => m.kind === "worker") && <p className="m-0 text-[13px] leading-5 text-text-muted">{text("crewAsk.crew.share.note")}</p>}
          <PendingInvitations
            orgId={party.orgId}
            invitations={crew.invitations}
            workers={invited}
            open={crew.open}
            onChanged={onChanged}
          />
        </>
      )}
    </div>
  );
}
