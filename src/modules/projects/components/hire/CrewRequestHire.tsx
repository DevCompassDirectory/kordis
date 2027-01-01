// Persoon inhuren (E6) under a crew request (J12 4, E6 10, ARCHITECTUUR 3.77 and 3.109). The supplier chose a zzp'er
// of his crew for open slots: this reads crew_request_hire_context and shows HireForms in the stand of a chain, with
// the chosen slots as shifts, the role of the supplier with the required certificates of the company, his standing
// agreement with the zzp'er when there is one, and only the question on leiding en toezicht. Crew leveren shows it as
// a panel over J12, and on a phone as its own page (/aanvragen/:id/inhuren).
import { useQuery } from "@tanstack/react-query";
import "~/core/i18n/app";
import "~/core/i18n/hire";
import "~/core/i18n/roles";
import { useText } from "~/core/i18n/useText";
import { EmptyState, ErrorState, Skeleton } from "~/core/ui";
import {
  type CrewRequestHireContext,
  crewRoleName,
  fetchCrewRequestHireContext,
} from "~/modules/projects/chain";
import type { ChosenShift } from "~/modules/projects/components/hire/ShiftsBlock";
import { fetchGapMonths } from "~/modules/projects/hire";
import { HireForms } from "~/modules/projects/components/hire/HireForms";
import type { ProjectRole } from "~/modules/projects/roles";
import { useCertificateTypes } from "~/modules/projects/useRoles";

export interface CrewRequestHireProps {
  requestId: string;
  slotIds: string[];
  crewMemberId: string;
  /** The draft of an earlier try that stopped on a last shift: trying again sends it, so none stays behind. */
  draftId?: string | null;
  /** After sending: back to the request. */
  onSent: () => void;
  /** A slot had a zzp'er on his last shift: the jobs to cancel first, and the draft that was saved. */
  onLastShift?: (bookingIds: string[], draftId: string) => void;
}

export const crewRequestHireKey = (requestId: string, slotIds: string[]) =>
  ["crewRequestHireContext", requestId, [...slotIds].sort().join(",")] as const;

/** The roles of the company on the request as the form reads them: the name is the role of the supplier. */
function rolesOf(ctx: CrewRequestHireContext): ProjectRole[] {
  return ctx.roles.map((r) => ({
    id: r.companyRoleId,
    name: r.supplierRole?.name ?? r.name,
    headcount: 0,
    hired: 0,
    startsOn: ctx.project.startsOn,
    endsOn: ctx.project.endsOn,
    countryCode: ctx.project.countryCode,
    certificates: r.certificates,
    answered: 0,
    proposals: 0,
    questions: 0,
    hasInvites: false,
  }));
}

export function CrewRequestHire({
  requestId,
  slotIds,
  crewMemberId,
  draftId = null,
  onSent,
  onLastShift,
}: CrewRequestHireProps) {
  const text = useText();
  const context = useQuery({
    queryKey: crewRequestHireKey(requestId, slotIds),
    queryFn: () => fetchCrewRequestHireContext(requestId, slotIds),
    enabled: requestId !== "" && slotIds.length > 0,
  });
  const types = useCertificateTypes();
  const gap = useQuery({
    queryKey: ["setting", "fast_route_max_gap_months"],
    queryFn: fetchGapMonths,
    staleTime: 60 * 60 * 1000,
  });

  if (context.isError || types.isError) {
    return (
      <ErrorState
        title={text("common.state.failed.title")}
        body={text("common.state.failed.body")}
        onRetry={() => void context.refetch()}
      />
    );
  }
  if (context.isSuccess && context.data === null)
    return <EmptyState title={text("common.error.notFound")} />;
  const ctx = context.data;
  if (!ctx || !types.data) return <Skeleton shape="card" />;
  // The zzp'er as a relation of the supplier: crew_request_hire_context gives the crewlid of each candidate.
  const connectionId =
    Object.entries(ctx.crewMembers).find(
      ([, member]) => member === crewMemberId,
    )?.[0] ?? null;
  if (!connectionId)
    return <EmptyState title={text("common.error.notFound")} />;
  const shifts: ChosenShift[] = ctx.slots.map((s) => ({
    shiftId: s.shiftId,
    roleId: s.roleId,
    day: s.day,
    name: s.name,
    startsAt: s.startsAt,
    endsAt: s.endsAt,
    roleName: crewRoleName(ctx.roles, s.roleId),
    slotId: s.id,
  }));

  return (
    <HireForms
      context={ctx}
      roles={rolesOf(ctx)}
      types={types.data}
      orgId={ctx.project.orgId}
      draft={null}
      draftId={draftId}
      connectionId={connectionId}
      gapMonths={gap.data ?? 0}
      shifts={{ shifts, onSent }}
      crewRequest={{
        requestId,
        orgName: ctx.request.orgName,
        crewMemberId,
        roles: ctx.roles,
        lendingStatus: ctx.lendingStatus,
        freeDossiersLeft: ctx.freeDossiersLeft,
        onSent,
        onLastShift,
      }}
    />
  );
}
