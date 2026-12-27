// Persoon inhuren (E6) as a panel over Inhuur (J2 4, ARCHITECTUUR 3.100): the person from the network, the chosen
// shifts and their roles filled in. The same blocks as the page; after sending the panel closes and the places
// stand on Uitgenodigd.
import { useQuery } from "@tanstack/react-query";
import "~/core/i18n/hire";
import "~/core/i18n/roles";
import { useText } from "~/core/i18n/useText";
import { ErrorState, SidePanel, Skeleton } from "~/core/ui";
import type { ChosenShift } from "~/modules/projects/components/hire/ShiftsBlock";
import { fetchGapMonths, fetchHireContext } from "~/modules/projects/hire";
import { HireForms } from "~/modules/projects/pages/HirePage";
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
  const failed = context.isError || roles.isError || types.isError;
  return (
    <SidePanel open={open} onClose={onClose} title={text("hire.title")} wide>
      {failed ? (
        <ErrorState
          title={text("common.state.failed.title")}
          body={text("common.state.failed.body")}
          onRetry={() => void context.refetch()}
        />
      ) : !context.data || !roles.data || !types.data ? (
        <Skeleton shape="card" />
      ) : (
        <HireForms
          context={context.data}
          roles={roles.data}
          types={types.data}
          orgId={orgId}
          draft={null}
          connectionId={connectionId}
          startEmail={startEmail}
          gapMonths={gap.data ?? 0}
          shifts={{ shifts, onSent }}
        />
      )}
    </SidePanel>
  );
}
