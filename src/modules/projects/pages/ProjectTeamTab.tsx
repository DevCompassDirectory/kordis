// J2 Inplannen, step 3 of the project (BOUWPLAN P.9, P.24, ARCHITECTUUR 3.100, 3.101, 3.134): who comes. What
// waits on you (a concept, a proposal about the terms, tijden to agree), the planning per day, the people per
// person with their panel, and the overview with the way to Dossiers, where the planning is confirmed. The
// planner chooses open places; Wie puts his own people on at once, or invites someone from his network with
// Persoon inhuren as a panel. Asking the network and crew suppliers is step 2, Uitvragen: an old address with
// ?uitvraag= goes there. A place of crew or the whole request can be withdrawn here. Of crew the company sees
// only the name and whether a required certificate is missing.
// Kordis fills nothing by itself and ranks nobody (J2 8). Archived or after the subscription ends: everything
// readable, nothing changeable.
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Navigate, useLocation, useSearchParams } from "react-router";
import { hasPermission } from "~/core/auth/permissions";
import { useActiveParty } from "~/core/auth/activeParty";
import { errorText } from "~/core/data/functionError";
import "~/core/i18n/ask";
import "~/core/i18n/hire";
import { formatShortDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { DetailLayout, WaitingList } from "~/core/patterns";
import { href } from "~/core/routing/paths";
import {
  Button,
  ConfirmDialog,
  ErrorState,
  InlineNotice,
  Modal,
  Select,
  Skeleton,
  Tabs,
  tabPanelProps,
  Tooltip,
  useToast,
} from "~/core/ui";
import { DayView } from "~/modules/projects/components/team/DayView";
import { SelectionBar } from "~/modules/projects/components/team/SelectionBar";
import { TeamHire } from "~/modules/projects/components/team/TeamHire";
import { TeamOverview } from "~/modules/projects/components/team/TeamOverview";
import { WhoCanStill } from "~/modules/projects/components/team/WhoCanStill";
import { WhoPanel } from "~/modules/projects/components/team/WhoPanel";
import { JobProposals } from "~/modules/jobs";
import {
  ApproveBar,
  ApproveDialog,
  canCount,
  type CanEntry,
  canKey,
  personKey,
  canOf,
  fetchCan,
  lapsingSoon,
  LetKnowDialog,
  provisionalKey,
} from "~/modules/asks";
import { CancelDialog } from "~/modules/projects/components/CancelDialog";
import { MessagesDialog } from "~/modules/projects/components/MessagesDialog";
import { PersonGrid } from "~/modules/projects/components/team/PersonGrid";
import { PersonPanel } from "~/modules/projects/components/team/PersonPanel";
import { TeamPeople } from "~/modules/projects/components/team/TeamPeople";
import { CrewPersonPanel } from "~/modules/projects/components/team/CrewPersonPanel";
import { TimesProposalDialog } from "~/modules/projects/components/team/TimesProposalDialog";
import {
  fetchPeople,
  type PeoplePerson,
  remindBooking,
} from "~/modules/projects/people";
import { useProjectOutlet } from "~/modules/projects/pages/ProjectPage";
import {
  planningTotals,
  type PlanningShift,
} from "~/modules/projects/planning";
import {
  addBookingShifts,
  clearAssignment,
  type CrewGroup,
  type CrewPerson,
  type CrewRequest,
  crewRequestOf,
  crewRequestRuns,
  crewRequestsKey,
  fetchCrewRequests,
  type NetworkCandidate,
  planMember,
  setAssignmentRole,
  type Slot,
  slotFromKey,
  openPlaces,
  slotKey,
  type StaffCandidate,
  type TeamPerson,
  teamPeople,
  fetchWorkerProposals,
  keepAssignment,
  waitingNoAnswer,
  waitingCrewChanged,
  waitingCrewSignedOff,
  waitingOnTimes,
  waitingSignedOff,
  withdrawCrewRequest,
  withdrawCrewSlot,
  type WorkerProposal,
  decideReplacement,
  fetchReplacements,
  type Replacement,
  replacementsKey,
} from "~/modules/projects/team";
import { projectKey } from "~/modules/projects/useProject";
import { planningKey, usePlanning } from "~/modules/projects/usePlanning";
import { useProjectRoles } from "~/modules/projects/useRoles";

type View = "day" | "person";
type Clearing = { person: TeamPerson; shift: PlanningShift; last: boolean };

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
  // ?shift= from the Planbord (J5 4) opens Per dag with that shift; ?persoon= from a dossier opens Per persoon.
  const focusShift = params.get("shift");
  const [view, setView] = useState<View>(
    params.get("persoon") && !focusShift ? "person" : "day",
  );
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [who, setWho] = useState(false);
  const [hiring, setHiring] = useState<NetworkCandidate | null>(null);
  const [clearing, setClearing] = useState<Clearing | null>(null);
  const [roleOf, setRoleOf] = useState<{
    person: TeamPerson;
    shift: PlanningShift;
    roleId: string;
  } | null>(null);
  const [over, setOver] = useState<{
    shift: PlanningShift;
    roleId: string;
    remove: Set<string>;
  } | null>(null);
  const people = useQuery({
    queryKey: ["projectPeople", project.id],
    queryFn: () => fetchPeople(project.id),
  });
  const timesProposals = useQuery({
    queryKey: ["workerProposals", project.id],
    queryFn: () => fetchWorkerProposals(project.id),
  });
  const [viewing, setViewing] = useState<WorkerProposal | null>(null);
  const [roleFilter, setRoleFilter] = useState<string | null>(null);
  // Crew of a supplier (P.13a): the requests of the project with only the names and the missing certificates.
  const crew = useQuery({
    queryKey: crewRequestsKey(project.id),
    queryFn: () => fetchCrewRequests(project.id),
  });
  // Kan (U.9e, J2 3 and 5): who said yes and who a supplier named, on no place until the planner chooses.
  const canQuery = useQuery({
    queryKey: provisionalKey(project.id),
    queryFn: () => fetchCan(project.id),
  });
  // A replacement a zzp'er proposed when he signed off (3.139): on the open place and in Wat op je wacht.
  const replacements = useQuery({
    queryKey: replacementsKey(project.id),
    queryFn: () => fetchReplacements(project.id),
  });
  const [replacing, setReplacing] = useState<{
    connectionId: string | null;
    startEmail: { email: string; name: string } | null;
    shifts: Slot[];
  } | null>(null);
  const [deciding, setDeciding] = useState<string | null>(null);
  const [approveSel, setApproveSel] = useState<Set<string>>(new Set());
  const [approving, setApproving] = useState<CanEntry[]>([]);
  const [telling, setTelling] = useState<{ mode: "one" | "many"; entries: CanEntry[] } | null>(null);
  const [slotWithdraw, setSlotWithdraw] = useState<{
    assignmentId: string;
    request: CrewRequest;
  } | null>(null);
  const [crewPanel, setCrewPanel] = useState<{
    person: CrewPerson;
    group: CrewGroup;
  } | null>(null);
  const [requestWithdraw, setRequestWithdraw] = useState<CrewRequest | null>(
    null,
  );
  // ?persoon= from a dossier opens his panel on Per persoon (E4.1 4); closing it takes the word off the address.
  const asked = params.get("persoon");
  const [chosen, setPanel] = useState<PeoplePerson | null>(null);
  const panel =
    chosen ??
    (asked ? (people.data?.people.find((p) => p.id === asked) ?? null) : null);
  const closePanel = () => {
    setPanel(null);
    if (asked) {
      setParams(
        (current) => {
          const next = new URLSearchParams(current);
          next.delete("persoon");
          return next;
        },
        { replace: true },
      );
    }
  };
  const [messaging, setMessaging] = useState<PeoplePerson | null>(null);
  const [cancelling, setCancelling] = useState<PeoplePerson | null>(null);
  const canHire =
    party.status === "ready" &&
    hasPermission(party.party.role, "booking.create", {
      isProjectLead: project.viewer === "project_lead",
    });
  // Crew aanvragen en intrekken: owner and planner. A project lead sees the request and the names, no price (E00 1).
  const canRequestCrew =
    party.status === "ready" &&
    hasPermission(party.party.role, "crew_request.manage");
  // An inquiry is step 2 (P.24): an old address /team?uitvraag= from a mail opens it there.
  const location = useLocation();
  const inquiryAsked = params.get("uitvraag");

  const roleNames = useMemo(
    () => new Map((roles.data ?? []).map((r) => [r.id, r.name])),
    [roles.data],
  );

  // After a change the planning comes first, so the person stands on his place at once. The rest follows at the
  // same time, without waiting: one after the other was slow and loaded the database (3.137).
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
    ])
      void queryClient.invalidateQueries({ queryKey });
  };

  const problem = (error: Parameters<typeof errorText>[0]) => {
    const t = errorText(error);
    toast.problem(text(t.key, t.values));
  };

  if (inquiryAsked)
    return (
      <Navigate
        replace
        to={`${href("projectAsk", { id: project.id })}${location.search}`}
      />
    );
  if (planning.isError || roles.isError) {
    return (
      <ErrorState
        title={text("common.state.failed.title")}
        body={text("common.state.failed.body")}
        onRetry={() => void Promise.all([planning.refetch(), roles.refetch()])}
      />
    );
  }
  if (!planning.data || !roles.data || !orgId) {
    return (
      <div aria-hidden="true" className="flex flex-col gap-3">
        <Skeleton shape="text" />
        <Skeleton shape="card" />
      </div>
    );
  }

  const plan = planning.data;
  const canEdit = plan.open && !project.archivedAt;
  const hire = href("projectHire", { id: project.id });
  const refreshPeople = () => void refresh();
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
          onChanged={refreshPeople}
        />
      )}
      {messaging && (
        <MessagesDialog
          person={messaging}
          onClose={() => setMessaging(null)}
          onSent={refreshPeople}
        />
      )}
      {cancelling && (
        <CancelDialog
          projectId={project.id}
          person={cancelling}
          onClose={() => setCancelling(null)}
          onDone={() => {
            setCancelling(null);
            refreshPeople();
          }}
        />
      )}
    </>
  );
  const crewDialogs = (
    <>
      {crewPanel && crew.data && (
        <CrewPersonPanel
          person={crewPanel.person}
          supplierName={crewPanel.group.supplierName}
          planning={plan}
          crew={crew.data}
          roleNames={roleNames}
          onWithdraw={(() => {
            const request = crew.data.requests.find(
              (r) => r.id === crewPanel.person.requestId,
            );
            return request &&
              canRequestCrew &&
              canEdit &&
              crewRequestRuns(request)
              ? (assignmentId: string) => {
                  setCrewPanel(null);
                  setSlotWithdraw({ assignmentId, request });
                }
              : undefined;
          })()}
          onClose={() => setCrewPanel(null)}
        />
      )}
      {slotWithdraw && (
        <ConfirmDialog
          open
          onClose={() => setSlotWithdraw(null)}
          title={text("team.crew.cancelSlot.title")}
          body={
            <p className="m-0">
              {text("team.crew.cancelSlot.body", {
                supplier: slotWithdraw.request.supplierName,
              })}
            </p>
          }
          confirmVerb={text("team.crew.cancelSlot.confirm")}
          variant="danger"
          onConfirm={async () => {
            const result = await withdrawCrewSlot(slotWithdraw.assignmentId);
            if (!result.ok)
              throw new Error(result.error.reason ?? result.error.code);
            toast.confirm(text("team.crew.cancelSlot.done"));
            await refresh();
          }}
        />
      )}
      {requestWithdraw && (
        <ConfirmDialog
          open
          onClose={() => setRequestWithdraw(null)}
          title={text("team.crew.cancelRequest.title")}
          body={
            <p className="m-0">
              {text("team.crew.cancelRequest.body", {
                supplier: requestWithdraw.supplierName,
              })}
            </p>
          }
          confirmVerb={text("team.crew.cancelRequest.confirm")}
          variant="danger"
          onConfirm={async () => {
            const result = await withdrawCrewRequest(requestWithdraw.id);
            if (!result.ok)
              throw new Error(result.error.reason ?? result.error.code);
            toast.confirm(text("team.crew.cancelRequest.done"));
            await refresh();
          }}
        />
      )}
    </>
  );
  const teamPeopleList = people.data ? (
    <TeamPeople
      projectId={project.id}
      planning={plan}
      people={people.data}
      roleNames={roleNames}
      onOpen={setPanel}
      onMessage={setMessaging}
      onCancel={setCancelling}
      onChanged={refreshPeople}
      crew={crew.data}
      onOpenCrew={(person, group) => setCrewPanel({ person, group })}
    />
  ) : null;
  // A concept and a proposal about the terms wait on you here (J2 3); a reminder waits on someone else.
  const jobWaiting = (people.data?.people ?? [])
    .filter((p) => p.step === "draft" || p.step === "proposal")
    .map((p) => ({
      key: `job-${p.id}`,
      text: text(
        p.step === "draft"
          ? "team.waiting.draft"
          : "team.waiting.termsProposal",
        { name: p.personName },
      ),
      action: (
        <Button
          size="sm"
          href={p.step === "draft" ? `${hire}?concept=${p.id}` : "#voorstellen"}
        >
          {text(
            p.step === "draft"
              ? "team.waiting.draft.action"
              : "status.step.action.proposal",
          )}
        </Button>
      ),
    }));
  if (roles.data.length === 0) {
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
  }
  if (plan.shifts.length === 0) {
    // Without shifts you hire for whole days (J2 3): Persoon inhuren zonder shifts is the action of the step.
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
        {canHire && canEdit && (
          <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
            {text("team.noDays.hire")}
          </p>
        )}
        <WaitingList title={text("team.waiting.title")} items={jobWaiting} />
        {canHire && <JobProposals projectId={project.id} />}
        {teamPeopleList}
        {dialogs}
      </div>
    );
  }

  const totals = planningTotals(plan);
  const slots: Slot[] = [...selected].map(slotFromKey);
  const toggle = (list: Slot[], on: boolean) =>
    setSelected((current) => {
      const next = new Set(current);
      for (const s of list) {
        if (on) next.add(slotKey(s));
        else next.delete(slotKey(s));
      }
      return next;
    });

  const doneWithSlots = async () => {
    setWho(false);
    setHiring(null);
    setSelected(new Set());
    await refresh();
  };

  // Iemand kiezen and Hele netwerk: these places, and the panel Wie zet je op deze plekken (D.7b).
  const choose = (list: Slot[]) => {
    setSelected(new Set(list.map(slotKey)));
    setWho(true);
  };

  const remind = async (person: TeamPerson) => {
    if (!person.bookingId) return;
    const result = await remindBooking(person.bookingId);
    if (!result.ok && result.error.code === "rate_limited")
      return toast.confirm(text("status.step.remindLimit"));
    if (!result.ok) return problem(result.error);
    toast.confirm(text("team.remind.done", { name: person.name ?? "" }));
  };

  const onStaff = async (person: StaffCandidate, list: Slot[] = slots) => {
    const result = await planMember(person.memberId, list);
    if (!result.ok) return problem(result.error);
    toast.confirm(
      text("team.who.staff.done", {
        name: person.name,
        count: result.data.planned,
      }),
    );
    await doneWithSlots();
  };

  const onNetwork = async (person: NetworkCandidate, list: Slot[] = slots) => {
    if (person.job?.state === "accepted") {
      const result = await addBookingShifts(person.job.id, list);
      if (!result.ok) return problem(result.error);
      toast.confirm(text("team.who.network.added", { name: person.name }));
      await doneWithSlots();
      return;
    }
    setSelected(new Set(list.map(slotKey)));
    setWho(false);
    setHiring(person);
  };

  // Uitnodigen: the proposal is taken, then Persoon inhuren with its shifts that are still to come; someone in your
  // network through his connection, someone new with his name and address filled in.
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
    const shifts = result.data.shifts;
    setSelected(new Set(shifts.map(slotKey)));
    setReplacing({
      connectionId: result.data.connectionId,
      startEmail: result.data.connectionId ? null : { email: result.data.email, name: result.data.name },
      shifts,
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
  const proposalsOf = (shiftId: string, roleId: string) =>
    (replacements.data ?? [])
      .filter((r) => r.shifts.some((s) => s.shiftId === shiftId && s.roleId === roleId))
      .map((r) => ({ id: r.id, proposerName: r.proposerName, name: r.name, inNetwork: r.connectionId !== null }));

  const timesWaiting = waitingOnTimes(plan).map(({ person, shift }) => ({
    key: person.id,
    text: text("team.waiting.changed", {
      name: person.name ?? "",
      shift: shift.name,
    }),
    action: canEdit ? (
      <Button
        size="sm"
        onClick={async () => {
          const result = await remindBooking(person.bookingId!);
          if (!result.ok && result.error.code === "rate_limited")
            return toast.confirm(text("status.step.remindLimit"));
          if (!result.ok) return problem(result.error);
          toast.confirm(text("team.remind.done", { name: person.name ?? "" }));
        }}
      >
        {text("team.waiting.changed.action")}
      </Button>
    ) : null,
  }));

  // P.10: a proposal on days and times, a sign-off with a place open, and a changed shift that began unanswered.
  const proposalsWaiting = (timesProposals.data ?? []).map((p) => ({
    key: `times-${p.proposal.id}`,
    text: text("team.waiting.proposal", { name: p.name }),
    action: canEdit ? (
      <Button size="sm" onClick={() => setViewing(p)}>
        {text("team.waiting.proposal.action")}
      </Button>
    ) : null,
  }));
  const signedOffWaiting = waitingSignedOff(plan).map(({ person, shift }) => ({
    key: `off-${person.id}`,
    text: text("team.waiting.signedOff", {
      name: person.name ?? "",
      shift: shift.name,
    }),
    action: canEdit ? (
      <Button
        size="sm"
        onClick={() => {
          setView("day");
          toggle([{ shiftId: shift.id, roleId: person.roleId }], true);
          setWho(true);
        }}
      >
        {text("team.waiting.signedOff.action")}
      </Button>
    ) : null,
  }));
  const noAnswerWaiting = waitingNoAnswer(plan).map(({ person, shift }) => ({
    key: `late-${person.id}`,
    text: text("team.waiting.noAnswer", {
      name: person.name ?? "",
      shift: shift.name,
    }),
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
        <Button
          size="sm"
          variant="ghost"
          onClick={() => setClearing({ person, shift, last: isLast(person) })}
        >
          {text("team.waiting.noAnswer.clear")}
        </Button>
      </div>
    ) : null,
  }));

  // P.13a: a sign-off of his crew (no button: he chooses), a changed shift he has to answer. Names wait in Uitvragen.
  const crewSignedOffWaiting = waitingCrewSignedOff(plan, crew.data).map(
    ({ request, shift, assignmentId }) => ({
      key: `crew-off-${assignmentId}`,
      text: text("team.waiting.signedOff.crew", {
        supplier: request.supplierName,
        shift: shift.name,
      }),
      action: null,
    }),
  );
  // It waits on the supplier: no button and not in the count of the step (J2 3).
  const crewChangedWaiting = waitingCrewChanged(plan, crew.data).map(
    ({ request, shift }) => ({
      key: `crew-changed-${request.id}-${shift.id}`,
      text: text("team.waiting.changed", {
        name: request.supplierName,
        shift: shift.name,
      }),
      action: null,
    }),
  );

  // U.9e: Kan per shift and role. Owner and planner tick who comes; who is left on a full line waits on Laten weten.
  const canData = canQuery.data ?? null;
  const manager = (canData?.manager ?? false) && canEdit;
  // Who asks other terms is not to choose before the answer in Uitvragen (0120): he stands apart under Kan.
  const isAsking = (e: CanEntry) => e.kind === "yes" && !e.lapsed && e.asksTerms === true;
  const entries = (canData?.entries ?? []).filter((e) => !isAsking(e));
  const openOf = (shiftId: string, roleId: string) => {
    const shift = plan.shifts.find((s) => s.id === shiftId);
    return shift ? openPlaces(shift, roleId) : 0;
  };
  const dayOf = (entry: CanEntry) => {
    const shift = plan.shifts.find((s) => s.id === entry.shiftId);
    return shift ? `${formatShortDay(shift.day)} · ${shift.name}` : "";
  };
  // Who can on a full line: per day one line in Wat op je wacht, with Laten weten.
  const waitingWordOf = new Map<string, CanEntry[]>();
  for (const shift of plan.shifts)
    for (const need of shift.needs) {
      if (openPlaces(shift, need.roleId) > 0) continue;
      const live = canOf(entries, shift.id, need.roleId).live;
      if (live.length > 0) waitingWordOf.set(shift.day, [...(waitingWordOf.get(shift.day) ?? []), ...live]);
    }
  const waitingWordCount = [...waitingWordOf.values()].reduce((n, list) => n + list.length, 0);
  const canOnOpen = canCount(entries.filter((e) => openOf(e.shiftId, e.roleId) > 0));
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
    ? lapsingSoon(entries.filter((e) => openOf(e.shiftId, e.roleId) > 0)).map((l) => ({
        key: `lapsing-${l.recipientId}`,
        text:
          l.days === 0
            ? text("ask.can.lapsingToday", { name: l.name })
            : text("ask.can.lapsing", { name: l.name, count: l.days }),
        action: null,
      }))
    : [];
  const chosenEntries = entries.filter(
    (e) => !e.lapsed && approveSel.has(canKey(e)) && openOf(e.shiftId, e.roleId) > 0,
  );
  // Ook op de andere shifts (3.138): the same person on other shifts where he can, not ticked yet, as far as
  // places are open there. One tick then reaches every day he said yes to.
  const alsoTargets = (entry: CanEntry): CanEntry[] => {
    const taken = new Map<string, number>();
    for (const e of entries) {
      if (!e.lapsed && approveSel.has(canKey(e))) {
        const k = `${e.shiftId}|${e.roleId}`;
        taken.set(k, (taken.get(k) ?? 0) + 1);
      }
    }
    const out: CanEntry[] = [];
    for (const e of entries) {
      if (e.lapsed || approveSel.has(canKey(e)) || personKey(e) !== personKey(entry)) continue;
      const k = `${e.shiftId}|${e.roleId}`;
      if ((taken.get(k) ?? 0) >= openOf(e.shiftId, e.roleId)) continue;
      if (out.some((o) => o.shiftId === e.shiftId)) continue;
      taken.set(k, (taken.get(k) ?? 0) + 1);
      out.push(e);
    }
    return out;
  };
  const approval = canData
    ? {
        entries,
        asking: (canData.entries ?? []).filter(isAsking),
        manager,
        selected: approveSel,
        onToggle: (entry: CanEntry, on: boolean) =>
          setApproveSel((current) => {
            const next = new Set(current);
            if (on) next.add(canKey(entry));
            else next.delete(canKey(entry));
            return next;
          }),
        onNotThisTime: (entry: CanEntry) => setTelling({ mode: "one", entries: [entry] }),
        onLetKnow: (list: CanEntry[]) => setTelling({ mode: "many", entries: list }),
        alsoOf: (entry: CanEntry) => alsoTargets(entry).length,
        onAlso: (entry: CanEntry) =>
          setApproveSel((current) => {
            const next = new Set(current);
            for (const e of alsoTargets(entry)) next.add(canKey(e));
            return next;
          }),
      }
    : undefined;

  const chosenShifts = slots
    .map((s) => {
      const shift = plan.shifts.find((x) => x.id === s.shiftId);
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

  // A job loses its last shift on this project: that is cancelling the job (E4.1).
  const isLast = (person: TeamPerson) =>
    person.kind === "booking" &&
    plan.shifts.filter((s) =>
      teamPeople(s).some(
        (p) => p.bookingId === person.bookingId && p.state !== "signed_off",
      ),
    ).length <= 1;

  return (
    <div data-tab="team" className="flex flex-col gap-5">
      {/* The count, the day of the confirmation and a change since then stand in Overzicht on the right, by the
          button they belong to (D.7b, rule 10). */}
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
      {canEdit && totals.count.open > 0 && canOnOpen > 0 && (
        <InlineNotice
          variant="neutral"
          title={text("ask.can.lead", {
            can: text("ask.can.lead.can", { count: canOnOpen }),
            open: text("ask.can.lead.open", { count: totals.count.open }),
          })}
          help={
            <Tooltip content={text("ask.can.help")} side="bottom">
              <button
                type="button"
                aria-label={text("ask.can.helpLabel")}
                className="inline-grid size-5 cursor-help place-items-center rounded-full border border-border-default bg-surface text-[11px] leading-none font-semibold text-text-secondary"
              >
                ?
              </button>
            </Tooltip>
          }
          action={
            <Button size="sm" href={href("projectAsk", { id: project.id })}>
              {text("team.plan.ask.action")}
            </Button>
          }
        />
      )}
      {canEdit && totals.count.open > 0 && canOnOpen === 0 && (
        <InlineNotice
          variant="neutral"
          title={text("team.plan.ask")}
          action={
            <Button size="sm" href={href("projectAsk", { id: project.id })}>
              {text("team.plan.ask.action")}
            </Button>
          }
        />
      )}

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

      {/* The bar of Inplannen (D.7b): the view, the role and Persoon inhuren. Above both columns, so the cards
      left and right start at the same height (27-12). */}
      <div className="flex flex-wrap items-center gap-2" data-team-bar="">
        <Tabs
          variant="segmented"
          tabs={[
            { key: "day", label: text("team.view.day") },
            { key: "person", label: text("team.view.person") },
          ]}
          active={view}
          onChange={(key) => setView(key as View)}
        />
        {view === "day" && roleNames.size > 1 && (
          <div className="w-[160px]">
            <Select
              name="team-role"
              size="sm"
              label={text("team.filter.role")}
              value={roleFilter ?? ""}
              onChange={(value) => setRoleFilter(value === "" ? null : value)}
              options={[
                { value: "", label: text("team.filter.role.all") },
                ...[...roleNames].map(([value, label]) => ({
                  value,
                  label,
                })),
              ]}
            />
          </div>
        )}
        {canHire && canEdit && (
          <span className="ml-auto">
            <Button variant="primary" href={hire}>
              {text("project.hire")}
            </Button>
          </span>
        )}
      </div>

      <DetailLayout
        wide
        aside={
          totals.shifts > 0 ? (
            <div className="flex flex-col gap-4">
              <TeamOverview
                planning={plan}
                canEdit={canEdit}
                confirmHref={href("projectDossiers", { id: project.id })}
                can={manager ? canOnOpen : 0}
                waitingWord={manager ? waitingWordCount : 0}
              />
              {canEdit && (
                <WhoCanStill
                  focusShift={focusShift}
                  planning={plan}
                  projectId={project.id}
                  roleNames={roleNames}
                  onStaff={onStaff}
                  onNetwork={onNetwork}
                  onAll={choose}
                />
              )}
            </div>
          ) : undefined
        }
      >
        <div className="flex flex-col gap-3">
          <div {...tabPanelProps(view)}>
            {view === "day" ? (
              <DayView
                planning={plan}
                projectId={project.id}
                roleNames={roleNames}
                roleFilter={roleFilter}
                focusShift={focusShift}
                canEdit={canEdit}
                selected={selected}
                onToggle={toggle}
                onChoose={choose}
                onRemind={(person) => void remind(person)}
                proposalsOf={proposalsOf}
                onClear={(person, shift) =>
                  setClearing({ person, shift, last: isLast(person) })
                }
                onRole={(person, shift) =>
                  setRoleOf({ person, shift, roleId: person.roleId })
                }
                onOver={(shift, roleId) =>
                  setOver({ shift, roleId, remove: new Set() })
                }
                crewOf={(person) => {
                  const request = crewRequestOf(crew.data, person.id);
                  if (!request) return undefined;
                  const may =
                    canRequestCrew && canEdit && crewRequestRuns(request);
                  return {
                    supplierName: request.supplierName,
                    onWithdraw: may
                      ? () =>
                          setSlotWithdraw({ assignmentId: person.id, request })
                      : undefined,
                    onWithdrawRequest: may
                      ? () => setRequestWithdraw(request)
                      : undefined,
                  };
                }}
                approval={approval}
              />
            ) : (
              teamPeopleList
            )}
          </div>
          {manager && view === "day" && (
            <ApproveBar
              count={chosenEntries.length}
              onClear={() => setApproveSel(new Set())}
              onSubmit={() => setApproving(chosenEntries)}
            />
          )}
          {canEdit && view === "day" && (
            <SelectionBar
              count={selected.size}
              onClear={() => setSelected(new Set())}
              onPlan={() => setWho(true)}
            />
          )}
        </div>
      </DetailLayout>
      {/* The days of Per persoon are wide: under the columns, at the full width of the page (rule 7). */}
      {view === "person" && (
        <PersonGrid planning={plan} roleNames={roleNames} crew={crew.data} />
      )}

      <WhoPanel
        open={who}
        projectId={project.id}
        slots={slots}
        onClose={() => setWho(false)}
        onStaff={onStaff}
        onNetwork={onNetwork}
      />
      {replacing && (
        <TeamHire
          open
          projectId={project.id}
          orgId={orgId}
          connectionId={replacing.connectionId}
          startEmail={replacing.startEmail}
          shifts={chosenShifts}
          onClose={() => setReplacing(null)}
          onSent={() => {
            setReplacing(null);
            void doneWithSlots();
          }}
        />
      )}
      {hiring && (
        <TeamHire
          open
          projectId={project.id}
          orgId={orgId}
          connectionId={hiring.connectionId}
          shifts={chosenShifts}
          onClose={() => setHiring(null)}
          onSent={() => void doneWithSlots()}
        />
      )}

      <ApproveDialog
        projectId={project.id}
        entries={approving}
        onClose={() => setApproving([])}
        onDone={() => {
          setApproveSel(new Set());
          void refresh();
        }}
      />
      {telling && (
        <LetKnowDialog
          projectId={project.id}
          mode={telling.mode}
          entries={telling.entries}
          dayOf={dayOf}
          onClose={() => setTelling(null)}
          onDone={() => {
            setApproveSel(new Set());
            void refresh();
          }}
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
      {clearing?.last && (
        <Modal
          open
          onClose={() => setClearing(null)}
          title={text("team.clear.title", {
            name: clearing.person.name ?? "",
            shift: clearing.shift.name,
          })}
          footer={
            <>
              <Button onClick={() => setClearing(null)}>
                {text("common.cancel")}
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  const person = people.data?.people.find(
                    (p) => p.id === clearing.person.bookingId,
                  );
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
      {clearing && !clearing.last && (
        <ConfirmDialog
          open
          onClose={() => setClearing(null)}
          title={text("team.clear.title", {
            name: clearing.person.name ?? "",
            shift: clearing.shift.name,
          })}
          body={
            <p className="m-0">
              {text(
                clearing.person.kind === "employee"
                  ? "team.clear.employee"
                  : "team.clear.worker",
                { name: clearing.person.name ?? "" },
              )}
            </p>
          }
          confirmVerb={text("team.clear.confirm")}
          variant="danger"
          onConfirm={async () => {
            const result = await clearAssignment(clearing.person.id);
            // The database knows best: a last shift after all is Annuleren, in the panel of the person.
            if (!result.ok && result.error.reason === "last_shift") {
              setClearing({ ...clearing, last: true });
              return;
            }
            if (!result.ok)
              throw new Error(result.error.reason ?? result.error.code);
            toast.confirm(text("team.clear.done"));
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
              <Button onClick={() => setRoleOf(null)}>
                {text("common.cancel")}
              </Button>
              <Button
                variant="primary"
                onClick={async () => {
                  const result = await setAssignmentRole(
                    roleOf.person.id,
                    roleOf.roleId,
                  );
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
            <p className="m-0">
              {text("team.slot.role.hint", { name: roleOf.person.name ?? "" })}
            </p>
            <Select
              name="assignment-role"
              label={text("team.slot.role")}
              value={roleOf.roleId}
              onChange={(roleId) =>
                setRoleOf({ ...roleOf, roleId: roleId as string })
              }
              options={roles.data.map((r) => ({ value: r.id, label: r.name }))}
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
              <Button onClick={() => setOver(null)}>
                {text("common.cancel")}
              </Button>
              <Button
                variant="primary"
                onClick={async () => {
                  for (const id of over.remove) {
                    const result = await clearAssignment(id);
                    if (!result.ok) {
                      problem(result.error);
                      break;
                    }
                  }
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
                  teamPeople(over.shift).filter((p) => p.roleId === over.roleId)
                    .length -
                    (over.shift.needs.find((n) => n.roleId === over.roleId)
                      ?.count ?? 0),
                ),
              })}
            </p>
            <ul className="m-0 flex list-none flex-col divide-y divide-border-subtle p-0">
              {teamPeople(over.shift)
                .filter((p) => p.roleId === over.roleId && p.kind !== "crew")
                .map((p) => (
                  <li
                    key={p.id}
                    className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 py-2"
                  >
                    <span className="text-[14px] leading-5 font-medium text-text-primary">
                      {p.name}
                    </span>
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

      {crewDialogs}
    </div>
  );
}
