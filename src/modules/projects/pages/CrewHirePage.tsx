// E6 in een keten, op /klussen/:id/meenemen (F4 9, FLOWS KE-5, ARCHITECTUUR 3.77). A zzp'er with Zelf mensen
// inhuren takes someone along on his own accepted job. The same E6, for his own business, within his own
// days, with the two questions of DOSSIER 7 first. A job that is not his, or no longer accepted: I1.
import { useQuery } from "@tanstack/react-query";
import { useLocation, useParams, useSearchParams } from "react-router";
import { useActiveParty } from "~/core/auth/activeParty";
import { HireGate } from "~/core/auth/HireGate";
import { useHireState } from "~/core/auth/hire";
import "~/core/i18n/hire";
import "~/core/i18n/roles";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { emptyTerms } from "~/core/patterns";
import { notFound } from "~/core/routing/notFound";
import { href } from "~/core/routing/paths";
import { Button, ErrorState, Skeleton } from "~/core/ui";
import { fetchCrewHireContext } from "~/modules/projects/chain";
import { fetchBookingDraft, fetchGapMonths } from "~/modules/projects/hire";
import { HireForms } from "~/modules/projects/components/hire/HireForms";
import {
  useCertificateTypes,
  useProjectRoles,
} from "~/modules/projects/useRoles";

export default function CrewHirePage() {
  const party = useActiveParty();
  if (party.status !== "ready") return <Skeleton shape="card" />;
  return <CrewHire party={party.party} />;
}

function CrewHire({ party }: { party: Parameters<typeof useHireState>[0] }) {
  const text = useText();
  const { id } = useParams();
  const [params] = useSearchParams();
  const conceptId = params.get("concept");
  // Uitnodigen on a replacement someone he took along proposed (F4, 3.139): the person and his shifts come in the
  // state of the navigation, never in the address.
  const replacement = replacementOf(useLocation().state);
  const hire = useHireState(party);
  const context = useQuery({
    queryKey: ["crewHireContext", id],
    queryFn: () => fetchCrewHireContext(id!),
    enabled: Boolean(id),
  });
  const ctx = context.data ?? null;
  const roles = useProjectRoles(
    ctx?.project.id ?? "",
    ctx?.project.orgId ?? null,
  );
  const types = useCertificateTypes();
  const gap = useQuery({
    queryKey: ["setting", "fast_route_max_gap_months"],
    queryFn: fetchGapMonths,
    staleTime: 60 * 60 * 1000,
  });
  const draft = useQuery({
    queryKey: ["bookingDraft", conceptId, null],
    queryFn: () => fetchBookingDraft(conceptId!, emptyTerms),
    enabled: conceptId !== null,
  });

  if (context.isSuccess && context.data === null) notFound();
  const back = {
    label: text("hire.chain.back"),
    href: href("job", { id: id ?? "" }),
  };
  const failed =
    context.isError || roles.isError || types.isError || draft.isError;

  let body;
  if (failed) {
    body = (
      <ErrorState
        title={text("common.state.failed.title")}
        body={text("common.state.failed.body")}
        onRetry={() => void context.refetch()}
      />
    );
  } else if (
    !ctx ||
    !roles.data ||
    !types.data ||
    (conceptId !== null && draft.data === undefined)
  ) {
    body = <Skeleton shape="card" />;
  } else if (conceptId === null && hire && !hire.canHire) {
    // A new job asks the right to hire of his own business; a concept can always be opened (E00 2).
    body = (
      <HireGate state={hire}>
        <Button variant="primary">{text("project.hire")}</Button>
      </HireGate>
    );
  } else {
    body = (
      <HireForms
        key={conceptId ?? "new"}
        chain={{
          parentId: ctx.parent.id,
          orgName: ctx.parent.orgName,
          lendingStatus: ctx.lendingStatus,
          shifts: replacement
            ? ctx.shifts.filter((s) => replacement.shiftIds.includes(s.shiftId))
            : ctx.shifts,
        }}
        context={ctx}
        roles={roles.data}
        types={types.data}
        orgId={ctx.project.orgId}
        draft={draft.data ?? null}
        connectionId={replacement?.connectionId ?? params.get("verbinding")}
        startEmail={replacement && !replacement.connectionId ? { email: replacement.email, name: replacement.name } : null}
        gapMonths={gap.data ?? 0}
      />
    );
  }

  return (
    <PageShell
      title={ctx?.project.name ?? null}
      primaryAction={null}
      back={back}
    >
      {body}
    </PageShell>
  );
}

/** What F4 passes on Uitnodigen of a replacement (JobChainReplacements). */
export interface ReplacementHireState {
  replacement: { connectionId: string | null; email: string; name: string; shiftIds: string[] };
}

function replacementOf(state: unknown): ReplacementHireState["replacement"] | null {
  const r = (state as Partial<ReplacementHireState> | null)?.replacement;
  return r && typeof r.email === "string" && Array.isArray(r.shiftIds) ? r : null;
}
