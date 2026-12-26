// Persoon inhuren under a request on a phone, /aanvragen/:id/inhuren (J12 2, E6 10, ARCHITECTUUR 3.109). The same form
// as the panel over J12: the chosen slots (?plekken=) and the zzp'er of the crew (?crewlid=) are given. After sending
// back to the request. When a slot holds the last shift of another zzp'er, his job is cancelled first. The form stays
// open with what was filled in, and it keeps the draft of the first try, so the retry sends that draft (as the panel
// does when it opens again).
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router";
import { useActiveParty } from "~/core/auth/activeParty";
import { hasPermission } from "~/core/auth/permissions";
import "~/core/i18n/crewSupply";
import "~/core/i18n/hire";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { href } from "~/core/routing/paths";
import { EmptyState, Skeleton } from "~/core/ui";
import { CancelJobDialog, type CancelJobs } from "~/modules/crew/components/CancelJobDialog";
import { crewSupplyKeys, fetchRequestDetail, nameOfJob } from "~/modules/crew/crewRequests";
import { CrewRequestHire, crewRequestHireKey } from "~/modules/projects";

export default function CrewRequestHirePage() {
  const text = useText();
  const { id = "" } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const party = useActiveParty();
  const ready = party.status === "ready" ? party.party : null;
  const allowed = ready !== null && hasPermission(ready.role, "crew.supply");
  const slotIds = (params.get("plekken") ?? "").split(",").filter((s) => s !== "");
  const crewMemberId = params.get("crewlid") ?? "";
  const detail = useQuery({ queryKey: ["crewRequest", id, "detail"], queryFn: () => fetchRequestDetail(id), enabled: allowed && id !== "", retry: false });
  const [cancel, setCancel] = useState<CancelJobs | null>(null);
  const back = href("crewRequest", { id });

  const sent = () => {
    void queryClient.invalidateQueries({ queryKey: crewSupplyKeys.request(id) });
    void queryClient.invalidateQueries({ queryKey: crewSupplyKeys.requests(ready?.orgId ?? null) });
    void navigate(back);
  };

  return (
    <div data-page="crew-request-hire">
      <PageShell title={text("hire.title")} primaryAction={null} back={{ label: text("hire.crewRequest.back"), href: back }}>
        {party.status !== "ready" ? (
          <Skeleton shape="card" />
        ) : !allowed || slotIds.length === 0 || crewMemberId === "" ? (
          <EmptyState title={text("common.error.notFound")} />
        ) : (
          <CrewRequestHire
            requestId={id}
            slotIds={slotIds}
            crewMemberId={crewMemberId}
            onSent={sent}
            onLastShift={(bookingIds) => setCancel({ bookingIds, name: detail.data ? nameOfJob(detail.data, bookingIds) : "", replacing: true })}
          />
        )}
        <CancelJobDialog
          jobs={cancel}
          onClose={() => setCancel(null)}
          onDone={() => {
            setCancel(null);
            void queryClient.invalidateQueries({ queryKey: crewRequestHireKey(id, slotIds) });
            void queryClient.invalidateQueries({ queryKey: crewSupplyKeys.request(id) });
          }}
        />
      </PageShell>
    </div>
  );
}
