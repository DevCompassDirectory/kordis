// J2 Inplannen, step 3 of the project (O.50, proef bedrijf/project-inplannen.html): Plekken per shift and role
// with Wie kan beside it. A click on an open place offers who said yes on that shift and your own people; a name
// can also be dragged from Wie kan. That is voorlopig: nobody hears anything, and whoever goes off a place is back
// under Wie kan. A click on someone makes him vast, gives him another role, takes him off while voorlopig, or signs
// him off with a message. The bar at the bottom counts and confirms the planning (ARCHITECTUUR 3.197). Who stands
// on a place comes only from a yes on that shift, or is one of your own people (3.196). Intrekken is Uitvragen.
// What waits on you stays on top.
// Kordis fills nothing by itself and ranks nobody (J2 8). Archived or after the subscription ends: everything
// readable, nothing changeable.
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState } from "react";
import { Navigate, useLocation, useSearchParams } from "react-router";
import { hasPermission } from "~/core/auth/permissions";
import { useActiveParty } from "~/core/auth/activeParty";
import { errorText } from "~/core/data/functionError";
import "~/core/i18n/ask";
import "~/core/i18n/hire";
import { formatList, formatShortDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { DetailLayout, WaitingList } from "~/core/patterns";
import { href } from "~/core/routing/paths";
import { Button, ConfirmDialog, ErrorState, InlineNotice, Modal, Select, Skeleton, useToast } from "~/core/ui";
import { JobProposals } from "~/modules/jobs";
import { approve, approveErrorText, type CanEntry, type CanYes, fetchCan, lapsingSoon, canOf, LetKnowDialog, personKey, provisionalKey } from "~/modules/asks";
import {
  boardPeople,
  boardPlaces,
  boardTally,
  type BoardPlace,
  freePeople,
  canFirm,
  holdsPlace,
  isFirm,
  pendingShown,
  pickable,
  whyNot,
} from "~/modules/projects/board";
import { CancelDialog } from "~/modules/projects/components/CancelDialog";
import { MessagesDialog } from "~/modules/projects/components/MessagesDialog";
import { ConfirmPlanningDialog } from "~/modules/projects/components/team/ConfirmPlanningDialog";
import { PersonPanel } from "~/modules/projects/components/team/PersonPanel";
import { PickMenu, SlotMenu } from "~/modules/projects/components/team/PlaceMenus";
import { type PendingPlace, PlacesCard } from "~/modules/projects/components/team/PlacesCard";
import { TeamHire } from "~/modules/projects/components/team/TeamHire";
import { TimesProposalDialog } from "~/modules/projects/components/team/TimesProposalDialog";
import { type BoardStaff, type Dragged, WhoCanCard } from "~/modules/projects/components/team/WhoCanCard";
import { CostCard } from "~/modules/projects/components/team/CostCard";
import { costsKey } from "~/modules/projects/costs";
import { fetchPeople, type PeoplePerson, remindBooking } from "~/modules/projects/people";
import { useProjectOutlet } from "~/modules/projects/pages/ProjectPage";
import type { Planning, PlanningShift } from "~/modules/projects/planning";
import {
  clearAssignments,
  confirmPlanning,
  crewRequestOf,
  crewRequestsKey,
  decideReplacement,
  fetchCandidates,
  fetchCrewRequests,
  fetchReplacements,
  fetchWorkerProposals,
  keepAssignment,
  openPlaces,
  planMember,
  type Replacement,
  replacementsKey,
  setAssignmentRole,
  type Slot,
  type TeamPerson,
  teamPeople,
  waitingCrewChanged,
  waitingCrewSignedOff,
  waitingNoAnswer,
  waitingOnTimes,
  waitingSignedOff,
  type WorkerProposal,
} from "~/modules/projects/team";
import { projectKey } from "~/modules/projects/useProject";
import { planningKey, usePlanning } from "~/modules/projects/usePlanning";
import { useProjectRoles } from "~/modules/projects/useRoles";

// Afmelden on the last shift of a job is cancelling the job (E4.1): that is in his panel.
type Clearing = { person: TeamPerson; shift: PlanningShift };
type Drag = Dragged | { kind: "move"; person: TeamPerson; from: BoardPlace };

export default function ProjectTeamTab() {
  const text = useText();
  const toast = useToast();
  const queryClient = useQueryClient();
  const { project } = useProjectOutlet();
  const party = useActiveParty();
  const orgId = party.status === "ready" ? party.party.orgId : null;
  const planning = usePlanning(project.id);
  const roles = useProjectRoles(project.id, orgId);
  const [params, setParams] = useSearchParams();
  // ?shift= from the Planbord (J5 4) brings that shift into view.
  const focusShift = params.get("shift");
  const [clearing, setClearing] = useState<Clearing | null>(null);
  // A name stands on the place at once and goes as soon as the planning shows one more person there than before
  // (before), so he is never on it twice. savedAt keeps it until the planning it was saved into is drawn, for when
  // he is not on that place after all.
  const [pending, setPending] = useState<Array<PendingPlace & { before: number; savedAt?: number }>>([]);
  const pendingSeq = useRef(0);
  // Van deze plek halen: he is off the place at once, and back under Wie kan; if it fails he is back on it.
  const [leaving, setLeaving] = useState<ReadonlySet<string>>(new Set());
  const shownAt = planning.dataUpdatedAt;
  const onPlace = (shiftId: string, roleId: string) => {
    const shift = planning.data?.shifts.find((s) => s.id === shiftId);
    return shift ? teamPeople(shift).filter((p) => p.roleId === roleId && holdsPlace(p)).length : 0;
  };
  const waiting = (p: PendingPlace & { before: number; savedAt?: number }) => pendingShown(p, onPlace(p.shiftId, p.roleId), shownAt);
  const holdingNow = pending.filter(waiting);
  const [roleOf, setRoleOf] = useState<{ person: TeamPerson; shift: PlanningShift; roleId: string } | null>(null);
  const [over, setOver] = useState<{ shift: PlanningShift; roleId: string; remove: Set<string> } | null>(null);
  const [pick, setPick] = useState<{ place: BoardPlace; anchor: HTMLElement } | null>(null);
  const [slot, setSlot] = useState<{ person: TeamPerson; place: BoardPlace; anchor: HTMLElement } | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [flash, setFlash] = useState<Set<string>>(new Set());
  const [confirming, setConfirming] = useState(false);
  const people = useQuery({ queryKey: ["projectPeople", project.id], queryFn: () => fetchPeople(project.id) });
  const timesProposals = useQuery({ queryKey: ["workerProposals", project.id], queryFn: () => fetchWorkerProposals(project.id) });
  const [viewing, setViewing] = useState<WorkerProposal | null>(null);
  // Crew of a supplier (P.13a): the requests of the project with only the names and the missing certificates.
  const crew = useQuery({ queryKey: crewRequestsKey(project.id), queryFn: () => fetchCrewRequests(project.id) });
  // Who said yes and who a supplier named (U.9e), on no place until the planner chooses.
  const canQuery = useQuery({ queryKey: provisionalKey(project.id), queryFn: () => fetchCan(project.id) });
  // Your own people for every shift and role of the project: they can go on any shift (3.196).
  const allSlots = useMemo(
    () => (planning.data?.shifts ?? []).flatMap((s) => s.needs.map((n) => ({ shiftId: s.id, roleId: n.roleId }))),
    [planning.data],
  );
  const staffQuery = useQuery({
    queryKey: ["teamCandidates", project.id, "board"],
    queryFn: () => fetchCandidates(project.id, allSlots),
    enabled: allSlots.length > 0,
  });
  // A replacement a zzp'er proposed when he signed off (3.139): in Wat op je wacht.
  const replacements = useQuery({ queryKey: replacementsKey(project.id), queryFn: () => fetchReplacements(project.id) });
  const [reopening, setReopening] = useState<{ kind: "concept" | "again"; bookingId: string } | null>(null);
  const [replacing, setReplacing] = useState<{
    connectionId: string | null;
    startEmail: { email: string; name: string } | null;
    shifts: Slot[];
  } | null>(null);
  const [deciding, setDeciding] = useState<string | null>(null);
  const [telling, setTelling] = useState<{ mode: "one" | "many"; entries: CanEntry[] } | null>(null);
  // Afmelden: always with a message, for one shift or all his shifts (3.197).
  const [signingOff, setSigningOff] = useState<{ person: TeamPerson; ids: string[]; shift: PlanningShift } | null>(null);
  // ?persoon= from a dossier opens his panel (E4.1 4); closing it takes the word off the address.
  const asked = params.get("persoon");
  const [chosen, setPanel] = useState<PeoplePerson | null>(null);
  const panel = chosen ?? (asked ? (people.data?.people.find((p) => p.id === asked) ?? null) : null);
  const closePanel = () => {
    setPanel(null);
    if (asked)
      setParams(
        (current) => {
          const next = new URLSearchParams(current);
          next.delete("persoon");
          return next;
        },
        { replace: true },
      );
  };
  const [messaging, setMessaging] = useState<PeoplePerson | null>(null);
  const [cancelling, setCancelling] = useState<PeoplePerson | null>(null);
  const canHire =
    party.status === "ready" &&
    hasPermission(party.party.role, "booking.create", { isProjectLead: project.viewer === "project_lead" });
  const canCosts = party.status === "ready" && hasPermission(party.party.role, "project.costs");
  // An inquiry is step 2 (P.24): an old address /team?uitvraag= from a mail opens it there.
  const location = useLocation();
  const inquiryAsked = params.get("uitvraag");
  const roleNames = useMemo(() => new Map((roles.data ?? []).map((r) => [r.id, r.name])), [roles.data]);

  // The board stands once the planning and the roles are there, so both are waited for.
  useEffect(() => {
    if (!focusShift || !planning.data || !roles.data) return;
    document.querySelector(`[data-board-place^="${CSS.escape(focusShift)}|"]`)?.scrollIntoView({ block: "center" });
  }, [focusShift, planning.data, roles.data]);

  // After a change the planning comes first, so the person stands on his place at once. The rest follows at the
  // same time, without waiting (3.137).
  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: planningKey(project.id) });
    for (const queryKey of [
      projectKey(project.id),
      ["teamCandidates", project.id],
      ["projectPeople", project.id],
      ["workerProposals", project.id],
      crewRequestsKey(project.id),
      provisionalKey(project.id),
      replacementsKey(project.id),
      ["projectAsks", project.id],
      costsKey(project.id),
    ])
      void queryClient.invalidateQueries({ queryKey });
  };
  const problem = (error: Parameters<typeof errorText>[0]) => {
    const t = errorText(error);
    toast.problem(text(t.key, t.values));
  };

  if (inquiryAsked) return <Navigate replace to={`${href("projectAsk", { id: project.id })}${location.search}`} />;
  if (planning.isError || roles.isError)
    return (
      <ErrorState
        title={text("common.state.failed.title")}
        body={text("common.state.failed.body")}
        onRetry={() => void Promise.all([planning.refetch(), roles.refetch()])}
      />
    );
  if (!planning.data || !roles.data || !orgId)
    return (
      <div aria-hidden="true" className="flex flex-col gap-3">
        <Skeleton shape="text" />
        <Skeleton shape="card" />
      </div>
    );

  const plan = withoutLeaving(planning.data, leaving);
  const canEdit = plan.open && !project.archivedAt;
  const askHref = href("projectAsk", { id: project.id });
  const refreshPeople = () => void refresh();
  const shiftById = new Map(plan.shifts.map((s) => [s.id, s]));
  const placeOf = (shiftId: string, roleId: string) =>
    document.querySelector(`[data-board-place="${CSS.escape(`${shiftId}|${roleId}`)}"]`);

  const dialogs = (
    <>
      {panel && (
        <PersonPanel
          projectId={project.id}
          person={panel}
          planning={plan}
          roleNames={roleNames}
          canEdit={canEdit}
          onClose={closePanel}
          onMessage={() => {
            setMessaging(panel);
            closePanel();
          }}
          onCancel={() => {
            setCancelling(panel);
            closePanel();
          }}
          onConcept={() => {
            setReopening({ kind: "concept", bookingId: panel.id });
            closePanel();
          }}
          onChanged={refreshPeople}
        />
      )}
      {messaging && <MessagesDialog person={messaging} onClose={() => setMessaging(null)} onSent={refreshPeople} />}
      {reopening && (
        <TeamHire
          open
          projectId={project.id}
          orgId={orgId}
          connectionId={null}
          shifts={[]}
          from={reopening}
          onClose={() => setReopening(null)}
          onSent={() => {
            setReopening(null);
            void refresh();
          }}
        />
      )}
      {cancelling && (
        <CancelDialog
          person={cancelling}
          onClose={() => setCancelling(null)}
          onDone={() => {
            setCancelling(null);
            refreshPeople();
          }}
          onAgain={(bookingId) => setReopening({ kind: "again", bookingId })}
        />
      )}
    </>
  );

  // A concept and a proposal about the terms wait on you here (J2 3); a reminder waits on someone else. The empty job
  // behind a voorlopig place is no concept of yours (3.197): it goes with Vastleggen, so it does not wait here. A job
  // without terms stays a concept after Vastleggen (0138), so that one does.
  const onBoard = new Set(plan.shifts.flatMap((s) => teamPeople(s).filter((p) => !p.noTerms).map((p) => p.bookingId)).filter(Boolean));
  const jobWaiting = (people.data?.people ?? [])
    .filter((p) => (p.step === "draft" && !onBoard.has(p.id)) || p.step === "proposal")
    .map((p) => ({
      key: `job-${p.id}`,
      text: text(p.step === "draft" ? "team.waiting.draft" : "team.waiting.termsProposal", { name: p.personName }),
      action: (
        <Button
          size="sm"
          href={p.step === "draft" ? undefined : "#voorstellen"}
          onClick={p.step === "draft" ? () => setReopening({ kind: "concept", bookingId: p.id }) : undefined}
        >
          {text(p.step === "draft" ? "team.waiting.draft.action" : "status.step.action.proposal")}
        </Button>
      ),
    }));
  if (roles.data.length === 0)
    return (
      <InlineNotice
        variant="neutral"
        title={text("team.noRoles")}
        action={
          <Button size="sm" href={href("projectRoles", { id: project.id })}>
            {text("team.noRoles.link")}
          </Button>
        }
      />
    );
  if (plan.shifts.length === 0)
    return (
      <div data-tab="team" className="flex flex-col gap-5">
        <InlineNotice
          variant="neutral"
          title={text("team.noDays")}
          action={
            <Button size="sm" href={href("projectRoles", { id: project.id })}>
              {text("team.noDays.link.setup")}
            </Button>
          }
        />
        <WaitingList title={text("team.waiting.title")} items={jobWaiting} />
        {canHire && <JobProposals projectId={project.id} />}
        {dialogs}
      </div>
    );

  // The board: places, who said yes, your own people.
  const places = boardPlaces(plan);
  const tally = boardTally(places);
  const canData = canQuery.data ?? null;
  const manager = (canData?.manager ?? false) && canEdit;
  // Who asks other terms is not to plan before the answer in Uitvragen (0120).
  const isAsking = (e: CanEntry): e is CanYes => e.kind === "yes" && !e.lapsed && e.asksTerms === true;
  const entries = (canData?.entries ?? []).filter((e) => !isAsking(e));
  const asking = (canData?.entries ?? []).filter(isAsking);
  const yesPeople = boardPeople(entries, plan);
  // A yes waits on nothing once he stands on that shift, by this answer or another role: not for Laten weten, not
  // for Vervalt binnenkort (0136).
  const standsOn = new Set(yesPeople.flatMap((p) => p.places.map((pl) => `${p.key}|${pl.shiftId}`)));
  const waitingEntries = entries.filter((e) => !e.placed && !standsOn.has(`${personKey(e)}|${e.shiftId}`));
  const free = freePeople(yesPeople);
  // The same count as the window of Iedereen vastleggen: whoever can be made vast, over the need too, and whoever
  // stands nowhere and hears he is not needed (0138).
  const nothingToFirm = plan.shifts.flatMap((s) => teamPeople(s)).filter(canFirm).length === 0 && free.length === 0;
  // All places of one of your own people: as employee, and as zzp'er or crew by who he is (0136). He stands on a
  // shift once, whichever way he came on it.
  const staffProfile = new Map((staffQuery.data?.staff ?? []).map((s) => [s.memberId, s.profileId]));
  const employeesOn = (memberId: string, shiftId?: string) =>
    plan.shifts
      .filter((s) => shiftId === undefined || s.id === shiftId)
      .reduce(
        (n, s) =>
          n +
          teamPeople(s).filter((p) =>
            p.kind === "employee"
              ? p.memberId === memberId
              : holdsPlace(p) && !!p.profileId && p.profileId === staffProfile.get(memberId),
          ).length,
        0,
      );
  const staff: BoardStaff[] = (staffQuery.data?.staff ?? []).map((s) => ({
    memberId: s.memberId,
    name: s.name,
    on: employeesOn(s.memberId),
  }));

  // Afmelden: the database says when the places are all his job has left (last_shift): that is cancelling the job.
  const signOff = (person: TeamPerson, ids: string[], shift: PlanningShift) => {
    setSlot(null);
    setSigningOff({ person, ids, shift });
  };
  // His places on this project: the same job, the same member, or crew with the same name from the same supplier.
  const supplierOf = (p: TeamPerson) => (p.kind === "crew" ? (crewRequestOf(crew.data, p.id)?.supplierName ?? null) : null);
  const sameCrew = (a: TeamPerson, b: TeamPerson) =>
    a.kind === "crew" && b.kind === "crew" && a.name !== null && a.name === b.name && supplierOf(a) !== null && supplierOf(a) === supplierOf(b);
  const placesOf = (person: TeamPerson, which: (p: TeamPerson) => boolean) =>
    plan.shifts
      .flatMap((s) => teamPeople(s))
      .filter(
        (p) =>
          which(p) &&
          (p.id === person.id ||
            (person.bookingId !== null && p.bookingId === person.bookingId) ||
            (person.kind === "employee" && p.kind === "employee" && p.memberId === person.memberId) ||
            sameCrew(person, p)),
      )
      .map((p) => p.id);
  const notFirmOf = (person: TeamPerson) => placesOf(person, canFirm);

  // The name stands on the place at once, until the new planning is there or the save failed.
  // The name stands on the place at once. `work` says whether it was placed: if not, the name goes at once.
  const holding = async (shiftId: string, roleId: string, name: string, work: () => Promise<boolean>) => {
    const key = `pending-${(pendingSeq.current += 1)}`;
    setPending((all) => [...all.filter(waiting), { key, shiftId, roleId, name, before: onPlace(shiftId, roleId) }]);
    let placed = false;
    try {
      placed = await work();
    } finally {
      const savedAt = queryClient.getQueryState(planningKey(project.id))?.dataUpdatedAt ?? 0;
      setPending((all) => (placed ? all.map((p) => (p.key === key ? { ...p, savedAt } : p)) : all.filter((p) => p.key !== key)));
    }
  };
  const placeYes = (entry: CanEntry) =>
    holding(entry.shiftId, entry.roleId, entry.name, async () => {
      setPick(null);
      const outcome = await approve(project.id, [entry]);
      const failed = outcome.failed[0];
      if (failed) {
        const t = approveErrorText(failed.error, failed.name);
        toast.problem(text(t.key, t.values));
        return false;
      }
      toast.confirm(text("team.board.pick.done", { name: entry.name }));
      await refresh();
      return true;
    });
  const placeStaff = (memberId: string, name: string, place: BoardPlace) =>
    holding(place.shift.id, place.roleId, name, async () => {
      setPick(null);
      const result = await planMember(memberId, [{ shiftId: place.shift.id, roleId: place.roleId }]);
      if (!result.ok) {
        problem(result.error);
        return false;
      }
      toast.confirm(text("team.board.pick.done", { name }));
      await refresh();
      return true;
    });
  const makeFirm = async (person: TeamPerson, ids: string[]) => {
    setSlot(null);
    const result = await confirmPlanning(project.id, ids);
    if (!result.ok) return problem(result.error);
    const { confirmed, noTerms } = result.data;
    const name = person.name ?? "";
    if (confirmed > 0) toast.confirm(text("team.board.firm.done", { name, count: confirmed }));
    else if (noTerms > 0) toast.problem(text("team.board.firm.noTerms", { name }));
    await refresh();
  };
  // Van deze plek halen: only while voorlopig, without a message. He is back under Wie kan.
  const takeOff = async (person: TeamPerson) => {
    setSlot(null);
    const name = person.name ?? "";
    if (isFirm(person)) return toast.problem(text("team.board.off.firm", { name }));
    setLeaving((all) => new Set(all).add(person.id));
    try {
      const result = await clearAssignments([person.id], false);
      if (!result.ok && result.error.reason === "firm") return toast.problem(text("team.board.off.firm", { name }));
      if (!result.ok) return problem(result.error);
      toast.confirm(text("team.board.off.done", { name }));
      await refresh();
    } finally {
      setLeaving((all) => {
        const rest = new Set(all);
        rest.delete(person.id);
        return rest;
      });
    }
  };

  // Dragging: a name from Wie kan, one of your own people, or one of your own people from one place to another.
  const dropOk = (place: BoardPlace): boolean => {
    if (!drag || place.open === 0) return false;
    if (drag.kind === "person") return whyNot(drag.person, place.shift.id, place.roleId) === "ok";
    if (drag.kind === "staff") return employeesOn(drag.staff.memberId, place.shift.id) === 0;
    // Only your own people move from place to place; anyone else goes back to Wie kan.
    return drag.person.kind === "employee" && drag.from.shift.id !== place.shift.id && employeesOn(drag.person.memberId ?? "", place.shift.id) === 0;
  };
  const onDrop = async (place: BoardPlace) => {
    const d = drag;
    setDrag(null);
    if (!d) return;
    const name = d.kind === "person" ? d.person.name : d.kind === "staff" ? d.staff.name : (d.person.name ?? "");
    // Whoever is vast moves only by Afmelden: he has heard that he stands there.
    if (d.kind === "move" && isFirm(d.person)) return toast.problem(text("team.board.off.firm", { name }));
    if (!dropOk(place)) {
      if (d.kind === "move" && d.person.kind !== "employee") return toast.problem(text("team.board.drag.back", { name }));
      const twice =
        d.kind === "person"
          ? whyNot(d.person, place.shift.id, place.roleId) === "twice"
          : employeesOn(d.kind === "staff" ? d.staff.memberId : (d.person.memberId ?? ""), place.shift.id) > 0;
      return toast.problem(text(twice ? "team.board.drag.twice" : "team.board.drag.no", { name }));
    }
    if (d.kind === "person") {
      const entry = d.person.entries.find((e) => e.shiftId === place.shift.id && e.roleId === place.roleId);
      if (entry) await placeYes(entry);
      return;
    }
    if (d.kind === "staff") return placeStaff(d.staff.memberId, name, place);
    // Moving: first on the new place, then off the old one, so he is never on neither.
    const moving = d.person;
    await holding(place.shift.id, place.roleId, name, async () => {
      const result = await planMember(moving.memberId ?? "", [{ shiftId: place.shift.id, roleId: place.roleId }]);
      if (!result.ok) {
        problem(result.error);
        return false;
      }
      const off = await clearAssignments([moving.id], false);
      if (!off.ok) problem(off.error);
      toast.confirm(text("team.board.pick.done", { name }));
      await refresh();
      return true;
    });
  };

  // Uitnodigen: the proposal is taken, then Persoon inhuren with its shifts that are still to come.
  const takeReplacement = async (r: Replacement) => {
    setDeciding(r.id);
    const result = await decideReplacement(r.id, "take");
    setDeciding(null);
    if (!result.ok) {
      if (result.error.code === "conflict" && result.error.reason === "lapsed") toast.problem(text("team.replacement.lapsed"));
      else if (result.error.code === "conflict" && result.error.reason === "decided") toast.problem(text("team.replacement.decided"));
      else problem(result.error);
      return void refresh();
    }
    if (result.data.result !== "taken") return void refresh();
    setReplacing({
      connectionId: result.data.connectionId,
      startEmail: result.data.connectionId ? null : { email: result.data.email, name: result.data.name },
      shifts: result.data.shifts,
    });
    void refresh();
  };
  const declineReplacement = async (r: Replacement) => {
    setDeciding(r.id);
    const result = await decideReplacement(r.id, "decline");
    setDeciding(null);
    if (!result.ok) {
      if (result.error.code === "conflict" && result.error.reason === "decided") toast.problem(text("team.replacement.decided"));
      else problem(result.error);
    } else toast.confirm(text("team.replacement.declined", { name: r.proposerName }));
    void refresh();
  };
  const replacementShifts = (replacing?.shifts ?? [])
    .map((s) => {
      const shift = shiftById.get(s.shiftId);
      return shift
        ? {
            shiftId: s.shiftId,
            roleId: s.roleId,
            day: shift.day,
            name: shift.name,
            startsAt: shift.startsAt,
            endsAt: shift.endsAt,
            roleName: roleNames.get(s.roleId) ?? "",
          }
        : null;
    })
    .filter((s): s is NonNullable<typeof s> => s !== null)
    .sort((a, b) => (a.startsAt < b.startsAt ? -1 : 1));

  const remindButton = (person: TeamPerson) => (
    <Button
      size="sm"
      onClick={async () => {
        const result = await remindBooking(person.bookingId!);
        if (!result.ok && result.error.code === "rate_limited") return toast.confirm(text("status.step.remindLimit"));
        if (!result.ok) return problem(result.error);
        toast.confirm(text("team.remind.done", { name: person.name ?? "" }));
      }}
    >
      {text("team.waiting.changed.action")}
    </Button>
  );
  const replacementWaiting = (replacements.data ?? []).map((r) => ({
    key: `replacement-${r.id}`,
    text: text("team.waiting.replacement", { name: r.proposerName, replacement: r.name, count: r.shifts.length }),
    action: canEdit ? (
      <div className="flex flex-wrap gap-2">
        <Button size="sm" loading={deciding === r.id} onClick={() => void takeReplacement(r)}>
          {text("team.replacement.invite")}
        </Button>
        <Button size="sm" variant="ghost" disabled={deciding === r.id} onClick={() => void declineReplacement(r)}>
          {text("team.replacement.decline")}
        </Button>
      </div>
    ) : null,
  }));
  const timesWaiting = waitingOnTimes(plan).map(({ person, shift }) => ({
    key: person.id,
    text: text("team.waiting.changed", { name: person.name ?? "", shift: shift.name }),
    action: canEdit ? remindButton(person) : null,
  }));
  const proposalsWaiting = (timesProposals.data ?? []).map((p) => ({
    key: `times-${p.proposal.id}`,
    text: text("team.waiting.proposal", { name: p.name }),
    action: canEdit ? (
      <Button size="sm" onClick={() => setViewing(p)}>
        {text("team.waiting.proposal.action")}
      </Button>
    ) : null,
  }));
  // A sign-off leaves an open place: Vervanger kiezen brings that place into view.
  const signedOffWaiting = waitingSignedOff(plan).map(({ person, shift }) => ({
    key: `off-${person.id}`,
    text: text("team.waiting.signedOff", { name: person.name ?? "", shift: shift.name }),
    action: canEdit ? (
      <Button size="sm" onClick={() => placeOf(shift.id, person.roleId)?.scrollIntoView({ block: "center", behavior: "smooth" })}>
        {text("team.waiting.signedOff.action")}
      </Button>
    ) : null,
  }));
  const noAnswerWaiting = waitingNoAnswer(plan).map(({ person, shift }) => ({
    key: `late-${person.id}`,
    text: text("team.waiting.noAnswer", { name: person.name ?? "", shift: shift.name }),
    action: canEdit ? (
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          onClick={async () => {
            const result = await keepAssignment(person.id);
            if (!result.ok) return problem(result.error);
            await refresh();
          }}
        >
          {text("team.waiting.noAnswer.keep")}
        </Button>
        <Button size="sm" variant="ghost" onClick={() => signOff(person, [person.id], shift)}>
          {text("team.waiting.noAnswer.clear")}
        </Button>
      </div>
    ) : null,
  }));
  // P.13a: a sign-off of his crew (no button: he chooses), a changed shift he has to answer.
  const crewSignedOffWaiting = waitingCrewSignedOff(plan, crew.data).map(({ request, shift, assignmentId }) => ({
    key: `crew-off-${assignmentId}`,
    text: text("team.waiting.signedOff.crew", { supplier: request.supplierName, shift: shift.name }),
    action: null,
  }));
  const crewChangedWaiting = waitingCrewChanged(plan, crew.data).map(({ request, shift }) => ({
    key: `crew-changed-${request.id}-${shift.id}`,
    text: text("team.waiting.changed", { name: request.supplierName, shift: shift.name }),
    action: null,
  }));
  // Who can on a full line: per day one line in Wat op je wacht, with Laten weten.
  const openOf = (shiftId: string, roleId: string) => {
    const shift = shiftById.get(shiftId);
    return shift ? openPlaces(shift, roleId) : 0;
  };
  const waitingWordOf = new Map<string, CanEntry[]>();
  for (const shift of plan.shifts)
    for (const need of shift.needs) {
      if (openPlaces(shift, need.roleId) > 0) continue;
      const live = canOf(waitingEntries, shift.id, need.roleId).live;
      if (live.length > 0) waitingWordOf.set(shift.day, [...(waitingWordOf.get(shift.day) ?? []), ...live]);
    }
  const letKnowWaiting = manager
    ? [...waitingWordOf.entries()]
        .sort(([a], [b]) => (a < b ? -1 : 1))
        .map(([day, list]) => ({
          key: `let-know-${day}`,
          text: text("ask.letKnow.waiting", { day: formatShortDay(day), count: list.length }),
          action: (
            <Button size="sm" onClick={() => setTelling({ mode: "many", entries: list })}>
              {text("ask.letKnow.action")}
            </Button>
          ),
        }))
    : [];
  const lapsingWaiting = manager
    ? lapsingSoon(waitingEntries.filter((e) => openOf(e.shiftId, e.roleId) > 0)).map((l) => ({
        key: `lapsing-${l.recipientId}`,
        text: l.days === 0 ? text("ask.can.lapsingToday", { name: l.name }) : text("ask.can.lapsing", { name: l.name, count: l.days }),
        action: null,
      }))
    : [];
  const dayOf = (entry: CanEntry) => {
    const shift = shiftById.get(entry.shiftId);
    return shift ? `${formatShortDay(shift.day)} · ${shift.name}` : "";
  };

  const showFree = () => {
    setFlash(new Set(free.map((p) => p.key)));
    document.querySelector("[data-board-whocan]")?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    window.setTimeout(() => setFlash(new Set()), 1600);
  };
  const pickPlace = pick?.place;

  return (
    <div data-tab="team" className="flex flex-col gap-5 pb-20">
      {project.archivedAt ? (
        <InlineNotice variant="neutral" title={text("team.archived")} />
      ) : !plan.open ? (
        <InlineNotice
          variant="neutral"
          title={text("team.closed")}
          action={
            <Button size="sm" href={href("settingsModules")}>
              {text("team.closed.link")}
            </Button>
          }
        />
      ) : null}
      <WaitingList
        title={text("team.waiting.title")}
        items={[
          ...jobWaiting,
          ...proposalsWaiting,
          ...replacementWaiting,
          ...signedOffWaiting,
          ...crewSignedOffWaiting,
          ...noAnswerWaiting,
          ...letKnowWaiting,
          ...lapsingWaiting,
          ...timesWaiting,
          ...crewChangedWaiting,
        ]}
      />
      {canHire && <JobProposals projectId={project.id} />}
      {canEdit && free.length > 0 && (
        <InlineNotice
          variant="info"
          title={text("team.board.free", { count: free.length })}
          body={formatList(free.map((p) => p.name))}
          action={
            <Button size="sm" variant="ghost" onClick={showFree}>
              {text("team.board.free.show")}
            </Button>
          }
        />
      )}
      {canEdit && tally.open > 0 && !places.some((p) => p.open > 0 && pickable(yesPeople, p.shift.id, p.roleId).length > 0) && (
        <InlineNotice
          variant="neutral"
          title={text("team.plan.ask")}
          action={
            <Button size="sm" href={askHref}>
              {text("team.plan.ask.action")}
            </Button>
          }
        />
      )}

      <DetailLayout
        wide
        aside={
          <div className="flex flex-col gap-4">
          {canCosts && <CostCard projectId={project.id} />}
          <WhoCanCard
            plan={plan}
            people={yesPeople}
            staff={staff}
            asking={asking}
            canEdit={canEdit}
            flash={flash}
            answerHref={(recipientId) => `${askHref}?persoon=${encodeURIComponent(recipientId)}`}
            onDrag={setDrag}
            dropOff={drag?.kind === "move" ? (drag.person.name ?? "") : null}
            onDropOff={() => {
              const d = drag;
              setDrag(null);
              if (d?.kind === "move") void takeOff(d.person);
            }}
          />
          </div>
        }
      >
        <PlacesCard
          places={places}
          pending={holdingNow}
          tally={tally}
          roleNames={roleNames}
          canEdit={canEdit}
          viaOf={(p) => (p.kind === "crew" ? supplierOf(p) : (p.via ?? null))}
          onOpen={(place, anchor) => {
            setSlot(null);
            setPick({ place, anchor });
          }}
          onPerson={(person, place, anchor) => {
            setPick(null);
            setSlot({ person, place, anchor });
          }}
          onOver={(place) => setOver({ shift: place.shift, roleId: place.roleId, remove: new Set() })}
          dropOk={drag ? dropOk : null}
          onDrop={(place) => void onDrop(place)}
          onDragPerson={(person, from) => setDrag(from ? { kind: "move", person, from } : null)}
        />
      </DetailLayout>

      <div
        data-board-bar=""
        className="sticky bottom-0 z-30 -mx-1 flex items-center gap-3 rounded-lg border border-border-subtle bg-surface-raised px-4 py-3 shadow-md max-sm:px-3"
      >
        <span className="flex min-w-0 flex-wrap gap-x-1 text-[13.5px] leading-5 tabular-nums">
          <strong className="font-strong whitespace-nowrap">{text("team.board.bar", { filled: tally.filled, total: tally.total })}</strong>
          {tally.filled > 0 && <span className="whitespace-nowrap text-text-secondary">{text("team.board.bar.firm", { count: tally.firm })}</span>}
          {tally.open > 0 && <span className="whitespace-nowrap text-text-secondary">{text("team.board.bar.open", { count: tally.open })}</span>}
        </span>
        {canEdit && (
          <span className="ml-auto shrink-0">
            {/* Iedereen vastleggen (3.197): nothing voorlopig and nobody to tell that he is not needed, then all stands vast. */}
            <Button variant="primary" disabled={nothingToFirm} onClick={() => setConfirming(true)}>
              {text(nothingToFirm && tally.filled > 0 ? "team.confirm.allFirm" : "team.confirm")}
            </Button>
          </span>
        )}
      </div>

      {pick && pickPlace && (
        <PickMenu
          place={pickPlace}
          anchor={pick.anchor}
          roleName={roleNames.get(pickPlace.roleId) ?? ""}
          yes={pickable(yesPeople, pickPlace.shift.id, pickPlace.roleId)}
          staff={staff.filter((s) => employeesOn(s.memberId, pickPlace.shift.id) === 0)}
          askHref={askHref}
          onYes={(entry) => void placeYes(entry)}
          onStaff={(memberId, name) => void placeStaff(memberId, name, pickPlace)}
          onClose={() => setPick(null)}
        />
      )}
      {slot && (
        <SlotMenu
          person={slot.person}
          place={slot.place}
          anchor={slot.anchor}
          notFirm={notFirmOf(slot.person).length}
          all={placesOf(slot.person, holdsPlace).length}
          canRole={slot.person.kind === "employee" && slot.place.shift.needs.length > 1}
          askHref={slot.person.kind === "booking" ? askHref : null}
          onOpen={(() => {
            const hired = people.data?.people.find((p) => p.id === slot.person.bookingId);
            return hired
              ? () => {
                  setSlot(null);
                  setPanel(hired);
                }
              : undefined;
          })()}
          onFirm={() => void makeFirm(slot.person, [slot.person.id])}
          onFirmAll={() => void makeFirm(slot.person, notFirmOf(slot.person))}
          onRole={() => {
            setSlot(null);
            setRoleOf({ person: slot.person, shift: slot.place.shift, roleId: slot.person.roleId });
          }}
          onOff={() => void takeOff(slot.person)}
          onSignOff={() => signOff(slot.person, [slot.person.id], slot.place.shift)}
          onSignOffAll={() => signOff(slot.person, placesOf(slot.person, holdsPlace), slot.place.shift)}
          onClose={() => setSlot(null)}
        />
      )}

      <ConfirmPlanningDialog
        project={project}
        plan={plan}
        notNeeded={free.map((p) => p.name)}
        open={confirming}
        onClose={() => setConfirming(false)}
        onDone={refreshPeople}
      />
      {replacing && (
        <TeamHire
          open
          projectId={project.id}
          orgId={orgId}
          connectionId={replacing.connectionId}
          startEmail={replacing.startEmail}
          shifts={replacementShifts}
          onClose={() => setReplacing(null)}
          onSent={() => {
            setReplacing(null);
            void refresh();
          }}
        />
      )}
      {telling && (
        <LetKnowDialog
          projectId={project.id}
          mode={telling.mode}
          entries={telling.entries}
          dayOf={dayOf}
          onClose={() => setTelling(null)}
          onDone={() => void refresh()}
        />
      )}
      <TimesProposalDialog
        proposal={viewing}
        onClose={() => setViewing(null)}
        onDone={(message) => {
          setViewing(null);
          toast.confirm(message);
          void refresh();
        }}
      />
      {clearing && (
        <Modal
          open
          onClose={() => setClearing(null)}
          title={text("team.clear.title", { name: clearing.person.name ?? "", shift: clearing.shift.name })}
          footer={
            <>
              <Button onClick={() => setClearing(null)}>{text("common.cancel")}</Button>
              <Button
                variant="primary"
                onClick={() => {
                  const person = people.data?.people.find((p) => p.id === clearing.person.bookingId);
                  setClearing(null);
                  if (person) setPanel(person);
                }}
              >
                {text("team.person.open")}
              </Button>
            </>
          }
        >
          <p className="m-0" data-clear-last="">
            {text("team.clear.last", { name: clearing.person.name ?? "" })}
          </p>
        </Modal>
      )}
      {signingOff && (
        <ConfirmDialog
          open
          onClose={() => setSigningOff(null)}
          title={text("team.signOff.title", { name: signingOff.person.name ?? "" })}
          body={
            <div className="flex flex-col gap-2">
              <p className="m-0">{text("team.signOff.body", { name: signingOff.person.name ?? "", count: signingOff.ids.length })}</p>
              {signingOff.person.kind === "crew" && (
                <p className="m-0">
                  {text("team.signOff.via", {
                    name: signingOff.person.name ?? "",
                    supplier: crewRequestOf(crew.data, signingOff.person.id)?.supplierName ?? "",
                  })}
                </p>
              )}
            </div>
          }
          confirmVerb={text("team.signOff.confirm")}
          variant="danger"
          onConfirm={async () => {
            const { person, ids, shift } = signingOff;
            const result = await clearAssignments(ids);
            if (!result.ok && result.error.reason === "last_shift") {
              setSigningOff(null);
              setClearing({ person, shift });
              return;
            }
            if (!result.ok) throw new Error(result.error.reason ?? result.error.code);
            const done = result.data.cleared;
            toast.confirm(text("team.signOff.done", { name: person.name ?? "", count: done }));
            await refresh();
          }}
        />
      )}
      {roleOf && (
        <Modal
          open
          onClose={() => setRoleOf(null)}
          title={text("team.slot.role")}
          footer={
            <>
              <Button onClick={() => setRoleOf(null)}>{text("common.cancel")}</Button>
              <Button
                variant="primary"
                onClick={async () => {
                  const result = await setAssignmentRole(roleOf.person.id, roleOf.roleId);
                  // A zzp'er goes only on a role he said yes to on this shift (0134).
                  if (!result.ok && result.error.reason === "no_yes")
                    return toast.problem(text("team.board.drag.no", { name: roleOf.person.name ?? "" }));
                  if (!result.ok) return problem(result.error);
                  setRoleOf(null);
                  await refresh();
                }}
              >
                {text("team.over.confirm")}
              </Button>
            </>
          }
        >
          <div className="flex flex-col gap-4">
            <p className="m-0">{text("team.slot.role.hint", { name: roleOf.person.name ?? "" })}</p>
            <Select
              name="assignment-role"
              label={text("team.slot.role")}
              value={roleOf.roleId}
              onChange={(roleId) => setRoleOf({ ...roleOf, roleId: roleId as string })}
              options={roleOf.shift.needs.map((n) => ({ value: n.roleId, label: roleNames.get(n.roleId) ?? "" }))}
            />
          </div>
        </Modal>
      )}
      {over && (
        <Modal
          open
          onClose={() => setOver(null)}
          title={text("team.over.title", { shift: over.shift.name })}
          footer={
            <>
              <Button onClick={() => setOver(null)}>{text("common.cancel")}</Button>
              <Button
                variant="primary"
                onClick={async () => {
                  const result = await clearAssignments([...over.remove]);
                  if (!result.ok) problem(result.error);
                  setOver(null);
                  await refresh();
                }}
              >
                {text("team.over.confirm")}
              </Button>
            </>
          }
        >
          <div className="flex flex-col gap-4">
            <p className="m-0">
              {text("team.over.body", {
                count: Math.max(
                  0,
                  teamPeople(over.shift).filter((p) => p.roleId === over.roleId).length -
                    (over.shift.needs.find((n) => n.roleId === over.roleId)?.count ?? 0),
                ),
              })}
            </p>
            <ul className="m-0 flex list-none flex-col divide-y divide-border-subtle p-0">
              {teamPeople(over.shift)
                .filter((p) => p.roleId === over.roleId && p.kind !== "crew")
                .map((p) => (
                  <li key={p.id} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 py-2">
                    <span className="text-[14px] leading-5 font-medium text-text-primary">{p.name}</span>
                    <Select
                      name={`over-${p.id}`}
                      label={p.name ?? ""}
                      value={over.remove.has(p.id) ? "remove" : "keep"}
                      onChange={(v) => {
                        const remove = new Set(over.remove);
                        if (v === "remove") remove.add(p.id);
                        else remove.delete(p.id);
                        setOver({ ...over, remove });
                      }}
                      options={[
                        { value: "keep", label: text("team.over.keep") },
                        { value: "remove", label: text("team.over.remove") },
                      ]}
                    />
                  </li>
                ))}
            </ul>
          </div>
        </Modal>
      )}
      {dialogs}
    </div>
  );
}

/** The planning without the places that are being taken off, so they go at once. */
function withoutLeaving(plan: Planning, leaving: ReadonlySet<string>): Planning {
  if (leaving.size === 0) return plan;
  return {
    ...plan,
    shifts: plan.shifts.map((s) => ({ ...s, people: s.people.filter((p) => !leaving.has((p as { id: string }).id)) })),
  };
}
