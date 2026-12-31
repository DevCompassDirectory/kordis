// J12 Aanvraag (step P.13a, ARCHITECTUUR 3.108): the supplier answers a crew request by picking a crewlid per slot.
// Someone in service is placed directly, without invitation or dossier. A zzp'er gets a job with a dossier (P.13b,
// ARCHITECTUUR 3.109): Uitnodigen opens Persoon inhuren as a panel, on a phone as its own page, and create-sub-booking
// assigns and sends in one call. Replacing a zzp'er, Niet te leveren on his slot and Bekijk plek take the shift off his
// job; on his last shift the function says last_shift and the page asks to cancel the job (cancel-booking) first.
// Opening marks a new request Bekeken (view_crew_request). The company
// never sees this page: it sees per slot the name and whether a required certificate is missing (crew_request_names).
// Bericht sturen opens the conversation between the two companies in Berichten (J8, P.14); once names are given,
// Naar de chat opens the chat of the project there. The DOSSIER 7.4 notice for someone in service is not
// shown: open point 2 of J12 is with the jurist, and the simplest choice is to show nothing.
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { type ReactNode, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { type ActiveParty, useActiveParty } from "~/core/auth/activeParty";
import { hasPermission } from "~/core/auth/permissions";
import { formatDay, formatMomentDate, formatTime, today } from "~/core/i18n/format";
import "~/core/i18n/crewAsk";
import "~/core/i18n/crewSupply";
import "~/core/i18n/planning";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { WaitingList } from "~/core/patterns";
import { fetchWorkRoles } from "~/core/roles/workRoles";
import { href } from "~/core/routing/paths";
import { Button, Card, DefinitionRow, EmptyState, ErrorState, InlineNotice, Skeleton, useToast } from "~/core/ui";
import { CancelJobDialog, type CancelJobs } from "~/modules/crew/components/CancelJobDialog";
import { ChangeDialog } from "~/modules/crew/components/ChangeDialog";
import { type ConfirmPreferred, ConfirmPreferredDialog } from "~/modules/crew/components/ConfirmPreferredDialog";
import { type CrewHire, CrewHirePanel } from "~/modules/crew/components/CrewHirePanel";
import { CrewWhoPanel } from "~/modules/crew/components/CrewWhoPanel";
import { DeclineDialog, type DeclineMode } from "~/modules/crew/components/DeclineDialog";
import { ReplaceDialog } from "~/modules/crew/components/ReplaceDialog";
import { RequestSlots } from "~/modules/crew/components/RequestSlots";
import { requestWordText } from "~/modules/crew/components/RequestList";
import { SupplyNotice } from "~/modules/crew/components/SupplyNotice";
import { MessageButton } from "~/modules/messages";
import { type WithdrawnSlot, WithdrawnSlotDialog } from "~/modules/crew/components/WithdrawnSlotDialog";
import { rateText, surchargeKinds, surchargesFromColumns, surchargeText } from "~/modules/crew/crewAgreements";
import {
  assignCrewMember,
  availabilityHref,
  type Candidate,
  crewHireHref,
  crewSupplyKeys,
  declinedByWorker,
  fetchRequest,
  fillable,
  lastOfJob,
  lastShiftJobs,
  liveSlots,
  nameOfJob,
  preferenceGroups,
  progress,
  type RequestDetail,
  type RequestRole,
  type RequestShift,
  type RequestSlot,
  requestFailure,
  returnedSlots,
  runningJobOf,
  setRoleLink,
  unassignCrewSlots,
  withdrawnWithWorker,
  workerHolds,
} from "~/modules/crew/crewRequests";

/** A phone opens Persoon inhuren as its own page (J12 2). */
const onPhone = () => typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(max-width: 699px)").matches;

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

type Who = { slotIds: string[]; mode: "fill" | "replace" | "signedOff"; name?: string; shiftName?: string; worker?: { last: boolean } | null };

function Loaded({ party, detail }: { party: ActiveParty; detail: RequestDetail }) {
  const text = useText();
  const toast = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const ownRoles = useQuery({ queryKey: ["workRoles", party.orgId], queryFn: () => fetchWorkRoles(party.orgId) });
  const roles = (ownRoles.data ?? []).map((r) => ({ id: r.id, name: r.name }));
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [who, setWho] = useState<Who | null>(null);
  const [picked, setPicked] = useState<Candidate | null>(null);
  const [busy, setBusy] = useState(false);
  const [change, setChange] = useState<RequestShift | null>(null);
  const [decline, setDecline] = useState<DeclineMode | null>(null);
  const [hire, setHire] = useState<CrewHire | null>(null);
  const [cancel, setCancel] = useState<CancelJobs | null>(null);
  const [withdrawn, setWithdrawn] = useState<WithdrawnSlot | null>(null);
  const [confirm, setConfirm] = useState<ConfirmPreferred | null>(null);
  /** The zzp'ers of Alle voorkeuren bevestigen still to invite: Persoon inhuren opens for them one after another. */
  const [queue, setQueue] = useState<Array<{ crewMemberId: string; slotIds: string[] }>>([]);
  const orgName = detail.clientName;
  const live = detail.word !== "declined" && detail.word !== "cancelled";
  const canAct = detail.open && live && !detail.closed;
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

  /** A zzp'er on his last shift: ask to cancel his job, then run what asked for it again. */
  const askCancel = (bookingIds: string[], then?: () => void, replacing = false) =>
    setCancel({ bookingIds, name: nameOfJob(detail, bookingIds), replacing, then });

  /** Uitnodigen: Persoon inhuren for the chosen slots, as a panel, or on a phone as its own page. */
  function openHire(candidate: Candidate, slotIds: string[]) {
    setWho(null);
    setPicked(null);
    if (onPhone()) return void navigate(crewHireHref(detail.id, slotIds, candidate.id));
    setHire({ slotIds, crewMemberId: candidate.id });
  }

  async function assign(candidate: Candidate, slotIds: string[], replacing: boolean) {
    // A zzp'er who already has a job under this request gets the shifts on that job, not a second job (3.109).
    const job = candidate.kind === "worker" ? runningJobOf(detail, candidate.id, slotIds) : null;
    if (candidate.kind === "worker" && !job) return openHire(candidate, slotIds);
    setBusy(true);
    const result = await assignCrewMember(slotIds, candidate.id, job ?? undefined);
    setBusy(false);
    const jobs = !result.ok ? lastShiftJobs(result.error) : null;
    if (jobs) {
      setPicked(null);
      askCancel(jobs, () => void assign(candidate, slotIds, replacing).catch(() => undefined), true);
      return;
    }
    if (!result.ok) {
      toast.problem(text(requestFailure(result.error)));
      throw new Error("not_assigned");
    }
    toast.confirm(
      replacing
        ? text("crewRequests.replace.done", { name: candidate.name, orgName })
        : job
          ? text("crewRequests.who.worker.added", { name: candidate.name, count: slotIds.length })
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

  /** A preference as the candidate Kiezen works with: the same assign, or Persoon inhuren for a zzp'er. */
  const asCandidate = (p: { crewMemberId: string; name: string; kind: "employee" | "worker" }): Candidate => ({
    id: p.crewMemberId,
    kind: p.kind,
    name: p.name,
    businessName: null,
    invited: false,
    roles: [],
    hasRole: true,
    certificates: { shared: false },
    availability: [],
    preferred: true,
    returned: false,
  });

  /** Bevestigen (J12 5): with a preference that can, at once; otherwise with its line in the window first. */
  function confirmPreferred(_shift: RequestShift, slot: RequestSlot) {
    const p = slot.preferred;
    if (!p) return;
    if (p.answer !== "can") return setConfirm({ kind: "one", preferred: p, slotIds: [slot.id] });
    void assign(asCandidate(p), [slot.id], false).catch(() => undefined);
  }

  /** The next zzp'er of Alle voorkeuren bevestigen, with how many are left. */
  function nextOfQueue(rest: Array<{ crewMemberId: string; slotIds: string[] }>) {
    setQueue(rest.slice(1));
    const next = rest[0];
    if (!next) return;
    if (rest.length > 1) toast.confirm(text("crewAsk.preferred.workersLeft", { count: rest.length }));
    if (onPhone()) return void navigate(crewHireHref(detail.id, next.slotIds, next.crewMemberId));
    setHire({ slotIds: next.slotIds, crewMemberId: next.crewMemberId });
  }

  async function confirmAll() {
    const groups = preferenceGroups(detail);
    let placed = 0;
    for (const g of groups.filter((x) => x.kind === "employee")) {
      const result = await assignCrewMember(g.slotIds, g.crewMemberId);
      if (!result.ok) {
        toast.problem(text(requestFailure(result.error)));
        refresh();
        throw new Error("not_assigned");
      }
      placed += g.slotIds.length;
    }
    if (placed > 0) toast.confirm(text("crewAsk.preferred.done", { count: placed }));
    setConfirm(null);
    refresh();
    nextOfQueue(groups.filter((x) => x.kind === "worker").map((g) => ({ crewMemberId: g.crewMemberId, slotIds: g.slotIds })));
  }

  async function onConfirmDialog(c: ConfirmPreferred) {
    if (c.kind === "all") return confirmAll();
    setConfirm(null);
    await assign(asCandidate(c.preferred), c.slotIds, false);
  }
  const preferences = preferenceGroups(detail).reduce((n, g) => n + g.slotIds.length, 0);

  const replaceSlot = (shift: RequestShift, slot: RequestSlot) =>
    setWho({
      slotIds: [slot.id],
      mode: "replace",
      name: slot.name ?? "",
      shiftName: shift.name,
      worker: workerHolds(slot) && slot.bookingId ? { last: lastOfJob(detail, slot.bookingId, [slot.id]) } : null,
    });

  async function removeWithdrawn(slot: WithdrawnSlot) {
    setBusy(true);
    const result = await unassignCrewSlots([slot.slotId]);
    setBusy(false);
    const jobs = !result.ok ? lastShiftJobs(result.error) : null;
    if (jobs) {
      setWithdrawn(null);
      return askCancel(jobs, refresh);
    }
    if (!result.ok) return toast.problem(text(requestFailure(result.error)));
    toast.confirm(text("crewRequests.cancelled.removeShift.done", { name: slot.name }));
    setWithdrawn(null);
    refresh();
  }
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
      <div data-request-talk className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <MessageButton label={text("crewRequests.detail.message")} kind="supplier" name={orgName} withId={detail.clientOrgId} />
        {placed && (
          <span className="flex flex-col gap-0.5">
            <Link className="w-fit text-[14px]" to={href("conversation", { soort: "project", id: detail.project.id })}>
              {text("crewRequests.detail.chat")}
            </Link>
            <span className="text-[13px] leading-5 text-text-muted">{text("crewRequests.detail.chat.note")}</span>
          </span>
        )}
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
      {detail.namesAsked && (
        <InlineNotice
          title={text("crewAsk.namesAsked", { orgName })}
          body={text("crewAsk.namesAsked.body", { orgName })}
          action={
            <Button size="sm" href={href("networkSuppliers")}>
              {text("crewAsk.namesAsked.go")}
            </Button>
          }
        />
      )}
      {detail.closed && (
        <InlineNotice title={text("crewAsk.state.closed")} body={text("crewAsk.detail.closed", { orgName, date: detail.closedAt ? formatMomentDate(detail.closedAt) : "" })} />
      )}
      {!detail.closed && live && detail.feedbackBy && (
        <p data-feedback-by="" className="m-0 text-[14px] leading-[22px] text-text-secondary">
          {detail.feedbackBy < today()
            ? text("crewAsk.detail.feedback.past", { orgName, date: formatDay(detail.feedbackBy) })
            : text("crewAsk.detail.feedback", { orgName, date: formatDay(detail.feedbackBy) })}
        </p>
      )}
      {live && <Waiting detail={detail} onChange={setChange} onWho={setWho} onWithdrawn={setWithdrawn} />}
      {canAct && preferences > 0 && (
        <div data-confirm-all="" className="flex flex-wrap items-center gap-3">
          <Button variant="primary" onClick={() => setConfirm({ kind: "all", count: preferences })}>
            {text("crewAsk.preferred.confirmAll")}
          </Button>
        </div>
      )}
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
        onConfirmPreferred={confirmPreferred}
        onOther={(slot) => setWho({ slotIds: [slot.id], mode: "fill" })}
      />
      <Link data-availability-link="" to={availabilityHref(detail)} className="self-start text-[14px] leading-[22px] font-medium">
        {text("crewRequests.who.availabilityLink")}
      </Link>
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
        worker={who?.worker ?? null}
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
        onLastShift={(bookingIds, again) => askCancel(bookingIds, () => void again())}
      />
      <CrewHirePanel
        requestId={detail.id}
        hire={hire}
        onClose={() => {
          setHire(null);
          setQueue([]);
        }}
        onSent={() => {
          setHire(null);
          setSelected(new Set());
          refresh();
          nextOfQueue(queue);
        }}
        onLastShift={(bookingIds, draftId) => {
          const again = hire ? { ...hire, draftId } : null;
          setHire(null);
          askCancel(bookingIds, () => setHire(again), true);
        }}
      />
      <ConfirmPreferredDialog confirm={confirm} onClose={() => setConfirm(null)} onConfirm={onConfirmDialog} />
      <WithdrawnSlotDialog
        slot={withdrawn}
        orgName={orgName}
        busy={busy}
        onClose={() => setWithdrawn(null)}
        onRemove={(slot) => void removeWithdrawn(slot)}
        onCancelJob={(slot) => {
          setWithdrawn(null);
          setCancel({ bookingIds: [slot.bookingId], name: slot.name });
        }}
      />
      <CancelJobDialog
        jobs={cancel}
        onClose={() => setCancel(null)}
        onDone={() => {
          setCancel(null);
          refresh();
        }}
      />
    </div>
  );
}

/**
 * Wat op je wacht (J12 2): a changed shift (Bekijk wijziging), a crewlid who signed off (Vervanger kiezen), a zzp'er
 * who declined his job or a part of it (Iemand anders kiezen, for the slots that opened again), and a withdrawn slot
 * with a zzp'er on it (Bekijk plek).
 */
function Waiting({
  detail,
  onChange,
  onWho,
  onWithdrawn,
}: {
  detail: RequestDetail;
  onChange: (shift: RequestShift) => void;
  onWho: (who: Who) => void;
  onWithdrawn: (slot: WithdrawnSlot) => void;
}) {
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
      if (slot.companyState === "signed_off" && (slot.state === "member" || slot.state === "worker"))
        items.push({
          key: `${slot.id}-off`,
          text: text("crewRequests.detail.waiting.signedOff", { name: slot.name ?? "", shift: shift.name }),
          action: detail.open ? (
            <Button variant="secondary" size="sm" onClick={() => onWho({ slotIds: [slot.id], mode: "signedOff", name: slot.name ?? "", shiftName: shift.name })}>
              {text("crewRequests.detail.waiting.signedOff.action")}
            </Button>
          ) : null,
        });
    }
  }
  for (const group of declinedByWorker(detail))
    items.push({
      key: `${group.bookingId}-${group.reason}-${group.slotIds[0]}`,
      text:
        group.reason === "times"
          ? text("crewRequests.detail.waiting.timesDeclined", { name: group.name, shift: group.shiftName ?? "" })
          : group.reason === "withdrew"
            ? text("crewRequests.detail.waiting.withdrew", { name: group.name })
            : group.part
              ? text("crewRequests.detail.waiting.declinedPart", { name: group.name, count: group.slotIds.length })
              : text("crewRequests.detail.waiting.declined", { name: group.name }),
      action: detail.open ? (
        <Button variant="secondary" size="sm" onClick={() => onWho({ slotIds: group.slotIds, mode: "fill" })}>
          {text("crewRequests.detail.waiting.declined.action")}
        </Button>
      ) : null,
    });
  for (const { shift, slot } of returnedSlots(detail))
    items.push({
      key: `${slot.id}-returned`,
      text: [
        text("crewAsk.returned.title", { orgName: detail.clientName, name: slot.returnedName ?? "" }),
        slot.returnNote,
        text("crewAsk.returned.employee", { name: slot.returnedName ?? "", shift: shift.name }),
      ]
        .filter(Boolean)
        .join(" "),
      action: (
        <Button variant="secondary" size="sm" onClick={() => onWho({ slotIds: [slot.id], mode: "fill" })}>
          {text("crewAsk.returned.action")}
        </Button>
      ),
    });
  for (const { slot } of withdrawnWithWorker(detail))
    items.push({
      key: `${slot.id}-withdrawn`,
      text: text("crewRequests.detail.waiting.cancelled", { orgName: detail.clientName, name: slot.name ?? "" }),
      action: (
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onWithdrawn({ slotId: slot.id, bookingId: slot.bookingId!, name: slot.name ?? "", last: lastOfJob(detail, slot.bookingId!, [slot.id]) })}
        >
          {text("crewRequests.detail.waiting.cancelled.action")}
        </Button>
      ),
    });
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
