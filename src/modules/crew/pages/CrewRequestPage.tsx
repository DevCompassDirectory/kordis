// J12 Aanvraag (step P.13a, ARCHITECTUUR 3.108): the supplier answers a crew request by picking a crewlid per slot.
// Someone in service is placed directly, without invitation or dossier. A zzp'er gets a job with a dossier; that comes
// with P.13b, so a zzp'er slot is a line only. Opening marks a new request Bekeken (view_crew_request). The company
// never sees this page: it sees per slot the name and whether a required certificate is missing (crew_request_names).
// Bericht sturen and Naar de chat come with Berichten (P.14). The DOSSIER 7.4 notice for someone in service is not
// shown: open point 2 of J12 is with the jurist, and the simplest choice is to show nothing.
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { type ReactNode, useState } from "react";
import { Link, useParams } from "react-router";
import { type ActiveParty, useActiveParty } from "~/core/auth/activeParty";
import { hasPermission } from "~/core/auth/permissions";
import { formatDay, formatMomentDate, formatTime } from "~/core/i18n/format";
import "~/core/i18n/crewSupply";
import "~/core/i18n/planning";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { WaitingList } from "~/core/patterns";
import { fetchWorkRoles } from "~/core/roles/workRoles";
import { href } from "~/core/routing/paths";
import { Button, Card, DefinitionRow, EmptyState, ErrorState, InlineNotice, Skeleton, useToast } from "~/core/ui";
import { ChangeDialog } from "~/modules/crew/components/ChangeDialog";
import { CrewWhoPanel } from "~/modules/crew/components/CrewWhoPanel";
import { DeclineDialog, type DeclineMode } from "~/modules/crew/components/DeclineDialog";
import { ReplaceDialog } from "~/modules/crew/components/ReplaceDialog";
import { RequestSlots } from "~/modules/crew/components/RequestSlots";
import { requestWordText } from "~/modules/crew/components/RequestList";
import { SupplyNotice } from "~/modules/crew/components/SupplyNotice";
import { rateText, surchargeKinds, surchargesFromColumns, surchargeText } from "~/modules/crew/crewAgreements";
import {
  assignCrewMember,
  type Candidate,
  crewSupplyKeys,
  fetchRequest,
  fillable,
  liveSlots,
  progress,
  type RequestDetail,
  type RequestRole,
  type RequestShift,
  type RequestSlot,
  requestFailure,
  setRoleLink,
} from "~/modules/crew/crewRequests";

export default function CrewRequestPage() {
  const text = useText();
  const { id = "" } = useParams();
  const party = useActiveParty();
  const ready = party.status === "ready" ? party.party : null;
  const allowed = ready !== null && hasPermission(ready.role, "crew.supply");
  const request = useQuery({ queryKey: crewSupplyKeys.request(id), queryFn: () => fetchRequest(id), enabled: allowed && id !== "", retry: false });
  const detail = request.data;
  const missing = request.isError && request.error instanceof Error && request.error.message === "not_found";
  const project = detail ? (detail.project.city ? text("crewRequests.detail.project", { project: detail.project.name, city: detail.project.city }) : detail.project.name) : undefined;

  return (
    <div data-page="crew-request">
      <PageShell
        title={detail ? text("crewRequests.detail.title", { orgName: detail.clientName }) : null}
        subtitle={project}
        primaryAction={null}
        back={{ label: text("crewRequests.title"), href: href("crewRequests") }}
        width="wide"
      >
        {!allowed || missing ? (
          <EmptyState title={text("common.error.notFound")} />
        ) : request.isError ? (
          <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={() => void request.refetch()} />
        ) : !detail || !ready ? (
          <div aria-hidden="true" className="flex flex-col gap-3">
            <Skeleton shape="row" />
            <Skeleton shape="row" />
            <Skeleton shape="row" />
          </div>
        ) : (
          <Loaded party={ready} detail={detail} />
        )}
      </PageShell>
    </div>
  );
}

type Who = { slotIds: string[]; mode: "fill" | "replace" | "signedOff"; name?: string; shiftName?: string };

function Loaded({ party, detail }: { party: ActiveParty; detail: RequestDetail }) {
  const text = useText();
  const toast = useToast();
  const queryClient = useQueryClient();
  const ownRoles = useQuery({ queryKey: ["workRoles", party.orgId], queryFn: () => fetchWorkRoles(party.orgId) });
  const roles = (ownRoles.data ?? []).map((r) => ({ id: r.id, name: r.name }));
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [who, setWho] = useState<Who | null>(null);
  const [picked, setPicked] = useState<Candidate | null>(null);
  const [busy, setBusy] = useState(false);
  const [change, setChange] = useState<RequestShift | null>(null);
  const [decline, setDecline] = useState<DeclineMode | null>(null);
  const orgName = detail.clientName;
  const live = detail.word !== "declined" && detail.word !== "cancelled";
  const canAct = detail.open && live;
  const { filled, total } = progress(detail);

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: crewSupplyKeys.request(detail.id) });
    void queryClient.invalidateQueries({ queryKey: crewSupplyKeys.requests(party.orgId) });
    void queryClient.invalidateQueries({ queryKey: ["crewCandidates", detail.id] });
  };
  const select = (ids: string[], on: boolean) =>
    setSelected((current) => {
      const next = new Set(current);
      for (const slotId of ids) {
        if (on) next.add(slotId);
        else next.delete(slotId);
      }
      return next;
    });

  async function link(role: RequestRole, ownRoleId: string) {
    // A role of the company that is no role of Onze rollen has nothing to link (crew_role_links holds work roles).
    if (!role.clientWorkRoleId) return;
    const result = await setRoleLink(party.orgId, role.clientWorkRoleId, ownRoleId);
    if (!result.ok) return toast.problem(text(requestFailure(result.error)));
    refresh();
  }

  async function assign(candidate: Candidate, slotIds: string[], replacing: boolean) {
    setBusy(true);
    const result = await assignCrewMember(slotIds, candidate.id);
    setBusy(false);
    if (!result.ok) {
      toast.problem(text(requestFailure(result.error)));
      throw new Error("not_assigned");
    }
    toast.confirm(
      replacing
        ? text("crewRequests.replace.done", { name: candidate.name, orgName })
        : text("crewRequests.who.employee.done", { name: candidate.name, count: slotIds.length, orgName }),
    );
    setWho(null);
    setPicked(null);
    setSelected(new Set());
    refresh();
  }

  function pick(candidate: Candidate) {
    if (!who) return;
    // Vervangen asks first what happens to the one on it; after a sign-off he went himself.
    if (who.mode === "replace") return setPicked(candidate);
    void assign(candidate, who.slotIds, who.mode === "signedOff").catch(() => undefined);
  }

  const replaceSlot = (shift: RequestShift, slot: RequestSlot) => setWho({ slotIds: [slot.id], mode: "replace", name: slot.name ?? "", shiftName: shift.name });
  const openSlots = liveSlots(detail).filter(({ shift, slot }) => fillable(detail, shift, slot));
  const placed = liveSlots(detail).some(({ slot }) => slot.state === "member" || slot.state === "worker");

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1 text-[14px] leading-[22px] text-text-secondary">
        {detail.project.startsOn && detail.project.endsOn && <span>{text("common.period", { from: formatDay(detail.project.startsOn), to: formatDay(detail.project.endsOn) })}</span>}
        {detail.sentAt && (
          <span>{text("crewRequests.detail.sentBy", { name: detail.sentByName, date: formatMomentDate(detail.sentAt), time: formatTime(detail.sentAt) })}</span>
        )}
        <span data-request-word={detail.word} className="font-medium text-text-primary">
          {requestWordText(detail.word, filled, total, text)}
        </span>
      </div>
      <SupplyNotice supplies={party.canSupplyCrew === true} open={detail.open} owner={party.role === "owner"} off="crewRequests.blocked.off" closed="crewRequests.closed" />
      {detail.word === "cancelled" && (
        <InlineNotice
          title={text("crewRequests.detail.cancelled", { orgName })}
          body={detail.cancelledAt ? text("common.attribution.withdrawn", { name: detail.cancelledByName ?? orgName, date: formatMomentDate(detail.cancelledAt), time: formatTime(detail.cancelledAt) }) : undefined}
        />
      )}
      {detail.word === "declined" && detail.declinedAt && (
        <InlineNotice
          title={text("crewRequests.detail.declined", { name: detail.declinedByName ?? "", date: formatMomentDate(detail.declinedAt), time: formatTime(detail.declinedAt) })}
          body={detail.declineMessage ?? undefined}
        />
      )}
      {detail.word === "expired" && <InlineNotice title={text("crewRequests.detail.expired")} />}
      {live && <Waiting detail={detail} onChange={setChange} onWho={setWho} />}
      <Agreement detail={detail} />
      {detail.message && (
        <Card title={text("crewRequests.detail.note.title", { name: detail.sentByName })}>
          <p className="m-0 text-[15px] leading-6 whitespace-pre-line">{detail.message}</p>
        </Card>
      )}
      {canAct && openSlots.length > 0 && <p className="m-0 text-[14px] leading-[22px] text-text-secondary">{text("crewRequests.select.hint")}</p>}
      <RequestSlots
        detail={detail}
        ownRoles={roles}
        selected={selected}
        onSelect={select}
        onLink={(role, id) => void link(role, id)}
        onReplace={replaceSlot}
        onUnavailable={(ids) => setDecline({ kind: "slots", slotIds: ids })}
      />
      {selected.size > 0 && canAct && (
        <div data-selection="" className="sticky bottom-4 z-10 flex flex-wrap items-center gap-3 rounded-lg border border-border-default bg-surface p-3 shadow-sm">
          <span className="text-[14px] font-medium">{text("crewRequests.select.count", { count: selected.size })}</span>
          <Button variant="primary" onClick={() => setWho({ slotIds: [...selected], mode: "fill" })}>
            {text("crewRequests.slot.choose")}
          </Button>
          <Button variant="secondary" onClick={() => setDecline({ kind: "slots", slotIds: [...selected] })}>
            {text("crewRequests.unavailable.action")}
          </Button>
          <Button variant="ghost" onClick={() => setSelected(new Set())}>
            {text("crewRequests.select.clear")}
          </Button>
        </div>
      )}
      <p className="m-0 text-[14px] leading-[22px] text-text-secondary">{text("crewRequests.detail.companySees", { orgName })}</p>
      {canAct && (
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap gap-2">
            {openSlots.length > 0 && (
              <Button variant="secondary" onClick={() => setDecline({ kind: "rest", open: openSlots.length })}>
                {text("crewRequests.detail.declineRest")}
              </Button>
            )}
            {!placed && (
              <Button variant="danger" onClick={() => setDecline({ kind: "request" })}>
                {text("crewRequests.detail.decline")}
              </Button>
            )}
          </div>
          {placed && <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("crewRequests.decline.blocked")}</p>}
        </div>
      )}
      {who && (
        <CrewWhoPanel
          key={`${who.mode}-${who.slotIds.join(",")}`}
          open
          detail={detail}
          slotIds={who.slotIds}
          allFilters={who.mode === "signedOff"}
          heading={
            who.mode === "signedOff"
              ? { title: text("crewRequests.signedOff.title", { shift: who.shiftName ?? "" }), body: text("crewRequests.signedOff.body", { name: who.name ?? "" }), note: text("crewRequests.signedOff.company", { orgName }) }
              : undefined
          }
          ownRoles={roles}
          onLink={(role, id) => void link(role, id)}
          onPick={pick}
          busy={busy}
          onClose={() => setWho(null)}
        />
      )}
      <ReplaceDialog
        open={picked !== null}
        name={who?.name ?? ""}
        orgName={orgName}
        onClose={() => setPicked(null)}
        onConfirm={() => (picked && who ? assign(picked, who.slotIds, true) : Promise.resolve())}
      />
      <ChangeDialog
        detail={detail}
        shift={change}
        onClose={() => setChange(null)}
        onDone={() => {
          setChange(null);
          refresh();
        }}
      />
      <DeclineDialog
        requestId={detail.id}
        orgName={orgName}
        mode={decline}
        onClose={() => setDecline(null)}
        onDone={() => {
          setDecline(null);
          setSelected(new Set());
          refresh();
        }}
      />
    </div>
  );
}

/**
 * Wat op je wacht (J12 2): a changed shift (Bekijk wijziging), a crewlid who signed off (Vervanger kiezen), a zzp'er
 * who declined (Iemand anders kiezen). Bekijk plek for a withdrawn slot with a zzp'er on it comes with his job (P.13b).
 */
function Waiting({ detail, onChange, onWho }: { detail: RequestDetail; onChange: (shift: RequestShift) => void; onWho: (who: Who) => void }) {
  const text = useText();
  const items: Array<{ key: string; text: string; action: ReactNode }> = [];
  for (const shift of detail.shifts.filter((s) => !s.removed && !s.started)) {
    if (shift.slots.some((s) => s.companyState === "crew_change"))
      items.push({
        key: `${shift.id}-changed`,
        text: text("crewRequests.detail.waiting.changed", { orgName: detail.clientName, shift: shift.name }),
        action: (
          <Button variant="secondary" size="sm" onClick={() => onChange(shift)}>
            {text("crewRequests.detail.waiting.changed.action")}
          </Button>
        ),
      });
    for (const slot of shift.slots) {
      if (slot.companyState === "signed_off" && slot.state === "member")
        items.push({
          key: `${slot.id}-off`,
          text: text("crewRequests.detail.waiting.signedOff", { name: slot.name ?? "", shift: shift.name }),
          action: detail.open ? (
            <Button variant="secondary" size="sm" onClick={() => onWho({ slotIds: [slot.id], mode: "signedOff", name: slot.name ?? "", shiftName: shift.name })}>
              {text("crewRequests.detail.waiting.signedOff.action")}
            </Button>
          ) : null,
        });
      if (slot.state === "open" && slot.lastBookingId)
        items.push({
          key: `${slot.id}-declined`,
          text: text("crewRequests.detail.waiting.declined", { name: slot.lastName ?? "" }),
          action: detail.open ? (
            <Button variant="secondary" size="sm" onClick={() => onWho({ slotIds: [slot.id], mode: "fill" })}>
              {text("crewRequests.detail.waiting.declined.action")}
            </Button>
          ) : null,
        });
    }
  }
  return <WaitingList title={text("crewRequests.waiting.title")} items={items} />;
}

/** De afspraak (J12 3): the price per role as it held when the request was sent, with the surcharges. Only here. */
function Agreement({ detail }: { detail: RequestDetail }) {
  const text = useText();
  const orgName = detail.clientName;
  if (!detail.agreement) {
    return (
      <Card title={text("crewRequests.detail.agreement.title")}>
        <div className="flex flex-col gap-2">
          <p className="m-0 text-[15px] leading-6">{text("crewRequests.detail.agreement.none", { orgName })}</p>
          <Link to={`${href("networkSuppliers")}?tab=opdrachtgevers`}>{text("crewRequests.detail.agreement.link")}</Link>
        </div>
      </Card>
    );
  }
  const surcharges = surchargesFromColumns(detail.agreement.surcharges);
  const slots = detail.shifts.flatMap((s) => s.slots);
  return (
    <Card title={text("crewRequests.detail.agreement.title")}>
      <div data-agreement="" className="flex flex-col gap-3">
        <p className="m-0 text-[14px] leading-[22px] text-text-secondary">{text("crewRequests.detail.agreement.body", { orgName })}</p>
        <dl className="m-0">
          {detail.roles.map((role) => {
            const rated = slots.find((s) => s.roleId === role.roleId && s.rateCents !== null && s.rateUnit !== null);
            return (
              <DefinitionRow key={role.roleId} label={role.name}>
                {rated ? rateText({ rateCents: rated.rateCents!, rateUnit: rated.rateUnit!, hoursPerDay: rated.hoursPerDay }, text) : text("crewRequests.detail.agreement.noRate")}
              </DefinitionRow>
            );
          })}
          {surchargeKinds.map((kind) => {
            const value = surchargeText(surcharges[kind], text);
            return value ? (
              <DefinitionRow key={kind} label={text(`terms.surcharge.${kind}`)}>
                {value}
              </DefinitionRow>
            ) : null;
          })}
        </dl>
      </div>
    </Card>
  );
}
