// Persoon inhuren (E6) as a panel over Inplannen (J2 4, ARCHITECTUUR 3.100): the person from the network, the chosen
// shifts and their roles filled in. Also a concept to finish, or a cancelled job to invite again with the same facts
// (O.53a, where the page E6 went). After sending the panel closes.
import { useQuery } from "@tanstack/react-query";
import "~/core/i18n/hire";
import "~/core/i18n/roles";
import { useText } from "~/core/i18n/useText";
import { ErrorState, SidePanel, Skeleton } from "~/core/ui";
import type { ChosenShift } from "~/modules/projects/components/hire/ShiftsBlock";
import { emptyTerms } from "~/core/patterns";
import { fetchBookingCopy, fetchBookingDraft, fetchGapMonths, fetchHireContext } from "~/modules/projects/hire";
import { HireForms } from "~/modules/projects/components/hire/HireForms";
import {
  useCertificateTypes,
  useProjectRoles,
} from "~/modules/projects/useRoles";

export interface TeamHireProps {
  open: boolean;
  projectId: string;
  orgId: string;
  /** Someone in your network; or null with startEmail for someone new (a proposed replacement, R.4). */
  connectionId: string | null;
  startEmail?: { email: string; name: string } | null;
  shifts: ChosenShift[];
  /** A concept to finish, or a cancelled job to start again from. */
  from?: { kind: "concept" | "again"; bookingId: string } | null;
  onClose: () => void;
  onSent: () => void;
}

export function TeamHire({
  open,
  projectId,
  orgId,
  connectionId,
  startEmail = null,
  shifts,
  from = null,
  onClose,
  onSent,
}: TeamHireProps) {
  const text = useText();
  const context = useQuery({
    queryKey: ["hireContext", projectId],
    queryFn: () => fetchHireContext(projectId),
    enabled: open,
  });
  const roles = useProjectRoles(projectId, orgId);
  const types = useCertificateTypes();
  const gap = useQuery({
    queryKey: ["setting", "fast_route_max_gap_months"],
    queryFn: fetchGapMonths,
    staleTime: 60 * 60 * 1000,
  });
  const draft = useQuery({
    queryKey: ["bookingDraft", from?.kind, from?.bookingId],
    queryFn: () => (from!.kind === "concept" ? fetchBookingDraft(from!.bookingId, emptyTerms) : fetchBookingCopy(from!.bookingId, emptyTerms)),
    enabled: open && from !== null,
  });
  const failed = context.isError || roles.isError || types.isError || draft.isError;
  return (
    <SidePanel open={open} onClose={onClose} title={text("hire.title")} wide>
      {failed ? (
        <ErrorState
          title={text("common.state.failed.title")}
          body={text("common.state.failed.body")}
          onRetry={() => void context.refetch()}
        />
      ) : !context.data || !roles.data || !types.data || (from !== null && draft.data === undefined) ? (
        <Skeleton shape="card" />
      ) : (
        <HireForms
          context={context.data}
          roles={roles.data}
          types={types.data}
          orgId={orgId}
          draft={draft.data ?? null}
          connectionId={connectionId}
          startEmail={startEmail}
          gapMonths={gap.data ?? 0}
          shifts={from ? null : { shifts, onSent }}
          onDone={from ? onSent : null}
        />
      )}
    </SidePanel>
  );
}
