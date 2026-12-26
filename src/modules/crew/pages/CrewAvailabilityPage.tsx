// J15 Mijn crew, tab Beschikbaarheid (step P.13b, ARCHITECTUUR 3.109): who of the crew can when, per day, from
// crew_availability in one query. Week (the default) or Maand, with Vorige, Volgende and Vandaag; from a request
// (J12) it opens on its days with ?van=&tot= (a week up to seven days, else a month) and ?aanvraag= for the line back.
// Filters on role and kind. The rows on name, never on who can most; per cell Kan, Bezet, Onbekend or Ingezet, never
// why and never hours. Ingezet links to the request (J12) or the own project (J2). Under the grid per day and role
// how many can. On a phone per day three short lists. Period and filters stay while you are on the page.
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { type ActiveParty, useActiveParty } from "~/core/auth/activeParty";
import { hasPermission } from "~/core/auth/permissions";
import "~/core/i18n/crewSupply";
import "~/core/i18n/planning";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { href } from "~/core/routing/paths";
import { Button, EmptyState, ErrorState, InlineNotice, Skeleton } from "~/core/ui";
import { AvailabilityGrid, type GridRow } from "~/modules/crew/components/AvailabilityGrid";
import { AvailabilityPeriod } from "~/modules/crew/components/AvailabilityPeriod";
import { CrewTabs } from "~/modules/crew/components/CrewTabs";
import { SupplyNotice } from "~/modules/crew/components/SupplyNotice";
import { type Period, periodDays, periodFromRequest, periodOf } from "~/modules/crew/availabilityPeriod";
import { type CrewKind, type CrewOverview, crewAvailabilityKey, fetchCrew, fetchCrewAvailability, fetchOwnProjectNames } from "~/modules/crew/crewMembers";
import { crewSupplyKeys, fetchRequests } from "~/modules/crew/crewRequests";

export default function CrewAvailabilityPage() {
  const text = useText();
  const party = useActiveParty();
  const ready = party.status === "ready" ? party.party : null;
  const orgId = ready?.orgId ?? null;
  const allowed = ready !== null && hasPermission(ready.role, "crew.supply");
  const crew = useQuery({ queryKey: crewSupplyKeys.list(orgId), queryFn: () => fetchCrew(orgId!), enabled: orgId !== null && allowed });

  return (
    <div data-page="crew-availability">
      <PageShell title={text("crew.title")} primaryAction={null} tabs={allowed ? <CrewTabs /> : undefined} width="wide">
        {!allowed ? (
          <EmptyState title={text("common.error.notFound")} />
        ) : crew.isError ? (
          <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={() => void crew.refetch()} />
        ) : !crew.data || !ready ? (
          <div aria-hidden="true" className="flex flex-col gap-3">
            <Skeleton shape="row" />
            <Skeleton shape="row" />
          </div>
        ) : (
          <Loaded party={ready} crew={crew.data} />
        )}
      </PageShell>
    </div>
  );
}

function Loaded({ party, crew }: { party: ActiveParty; crew: CrewOverview }) {
  const text = useText();
  const [params] = useSearchParams();
  const requestId = params.get("aanvraag");
  const fromRequest = useMemo(() => periodFromRequest(params.get("van"), params.get("tot")), [params]);
  const [period, setPeriod] = useState<Period>(() => fromRequest?.period ?? periodOf("week", null));
  const [role, setRole] = useState<string | null>(null);
  const [kind, setKind] = useState<CrewKind | null>(null);
  const days = periodDays(period);
  const from = days[0]!;
  const to = days[days.length - 1]!;
  const availability = useQuery({ queryKey: crewAvailabilityKey(party.orgId, from, to), queryFn: () => fetchCrewAvailability(party.orgId, from, to) });
  const requests = useQuery({ queryKey: crewSupplyKeys.requests(party.orgId), queryFn: () => fetchRequests(party.orgId) });
  const projectIds = useMemo(
    () => [...new Set([...(availability.data?.values() ?? [])].flat().flatMap((d) => (d.projectId ? [d.projectId] : [])))].sort(),
    [availability.data],
  );
  const projects = useQuery({ queryKey: ["crewAvailabilityProjects", party.orgId, projectIds.join(",")], queryFn: () => fetchOwnProjectNames(projectIds), enabled: projectIds.length > 0 });
  const requestNames = useMemo(() => new Map((requests.data ?? []).map((r) => [r.id, r.clientName])), [requests.data]);
  const roles = useMemo(
    () => [...new Map(crew.members.flatMap((m) => m.roles).map((r) => [r.id, r.name])).entries()].sort((a, b) => a[1].localeCompare(b[1], "nl")),
    [crew.members],
  );
  const request = requestId ? (requests.data ?? []).find((r) => r.id === requestId) : undefined;

  const rows: GridRow[] = crew.members
    .filter((m) => !role || m.roles.some((r) => r.id === role))
    .filter((m) => !kind || m.kind === kind)
    .map((m) => ({ id: m.id, name: m.name, roleIds: m.roles.map((r) => r.id), days: availability.data?.get(m.id) ?? [] }));

  return (
    <div className="flex flex-col gap-6">
      <SupplyNotice supplies={party.canSupplyCrew === true} open={crew.open} owner={party.role === "owner"} off="crew.off" closed="crew.closed" />
      {request && (
        <InlineNotice
          title={text("crew.availability.request", { orgName: request.clientName })}
          action={
            <Button variant="secondary" size="sm" href={href("crewRequest", { id: request.id })}>
              {text("crew.availability.request.back")}
            </Button>
          }
        />
      )}
      {crew.members.length === 0 ? (
        <EmptyState
          title={text("crew.availability.empty.title")}
          body={text("crew.availability.empty.body")}
          action={
            <Button variant="primary" href={href("crew")}>
              {text("crew.toCrew")}
            </Button>
          }
        />
      ) : (
        <>
          <AvailabilityPeriod
            period={period}
            onChange={setPeriod}
            roles={roles}
            role={role}
            onRole={setRole}
            kind={kind}
            onKind={setKind}
          />
          <h2 className="m-0 text-[17px] leading-6 font-semibold">{text("crew.availability.title")}</h2>
          {availability.isError ? (
            <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={() => void availability.refetch()} />
          ) : availability.isPending ? (
            <div aria-hidden="true" className="flex flex-col gap-3">
              <Skeleton shape="row" />
              <Skeleton shape="row" />
            </div>
          ) : (
            <AvailabilityGrid
              days={days}
              rows={rows}
              roles={roles.filter(([id]) => !role || id === role)}
              highlight={fromRequest ? { from: fromRequest.from, to: fromRequest.to } : null}
              requestNames={requestNames}
              projectNames={projects.data ?? new Map()}
            />
          )}
          <Legend />
        </>
      )}
    </div>
  );
}

function Legend() {
  const text = useText();
  return (
    <div data-block="availability-legend" className="flex flex-col gap-1">
      <ul className="m-0 flex list-none flex-col gap-0.5 p-0 text-[13px] leading-5 text-text-secondary">
        <li>{text("crew.availability.legend.free")}</li>
        <li>{text("crew.availability.legend.busy")}</li>
        <li>{text("crew.availability.legend.unknown")}</li>
        <li>{text("crew.availability.legend.deployed")}</li>
      </ul>
      <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("crew.availability.perShift")}</p>
    </div>
  );
}
