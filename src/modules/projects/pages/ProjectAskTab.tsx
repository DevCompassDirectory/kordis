// Uitvragen, step 2 of the project (BOUWPLAN P.24, ARCHITECTUUR 3.134): who can come. The open places that are
// not asked yet, to choose; Uitvraag maken asks people in the network (P.11), Crew aanvragen a crew supplier
// (P.13a). What comes back waits here: answers to assign, a concept to finish, names a supplier gave. Under it the
// inquiries and the crew requests of this project, each with its handling; Plekken bijvragen adds the chosen
// places to a running request (add-crew-slots). ?uitvraag=nieuw or ?uitvraag=<id> opens the panels, so
// /uitvragen/nieuw, /uitvragen/:id, an old address on Inhuur and a notification land here. Planning someone in
// is the next step, Inplannen. Kordis fills nothing by itself and ranks nobody.
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { hasPermission } from "~/core/auth/permissions";
import { useActiveParty } from "~/core/auth/activeParty";
import "~/core/i18n/crewSupply";
import { formatDay, formatMomentDate } from "~/core/i18n/format";
import "~/core/i18n/hire";
import "~/core/i18n/inquiries";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import { useShiftText, WaitingList } from "~/core/patterns";
import { href } from "~/core/routing/paths";
import {
  Button,
  Card,
  Checkbox,
  ConfirmDialog,
  ErrorState,
  InlineNotice,
  Skeleton,
  cx,
  useToast,
} from "~/core/ui";
import {
  AnswersPanel,
  fetchProjectInquiries,
  InquiryPanel,
} from "~/modules/inquiries";
import { CrewNames } from "~/modules/projects/components/team/CrewNames";
import { CrewRequestPanel } from "~/modules/projects/components/team/CrewRequestPanel";
import { useProjectOutlet } from "~/modules/projects/pages/ProjectPage";
import type { PlanningShift } from "~/modules/projects/planning";
import {
  type CrewRequest,
  crewRequestRuns,
  crewRequestsKey,
  fetchCrewRequests,
  type InquiryOpen,
  inquiryFromAddress,
  inquiryWaiting,
  openPlaces,
  type Slot,
  slotFromKey,
  slotKey,
  waitingCrewNames,
  withdrawCrewRequest,
} from "~/modules/projects/team";
import { projectKey } from "~/modules/projects/useProject";
import { planningKey, usePlanning } from "~/modules/projects/usePlanning";
import { useProjectRoles } from "~/modules/projects/useRoles";

/** One open place to choose: a role on a shift with how many are still open and not asked. */
interface OpenPlace {
  slot: Slot;
  shift: PlanningShift;
  roleName: string;
  open: number;
}

export default function ProjectAskTab() {
  const text = useText();
  const toast = useToast();
  const shiftText = useShiftText();
  const queryClient = useQueryClient();
  const { project } = useProjectOutlet();
  const party = useActiveParty();
  const orgId = party.status === "ready" ? party.party.orgId : null;
  const planning = usePlanning(project.id);
  const roles = useProjectRoles(project.id, orgId);
  const [params, setParams] = useSearchParams();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const inquiries = useQuery({
    queryKey: ["projectInquiries", project.id],
    queryFn: () => fetchProjectInquiries(project.id),
  });
  const crew = useQuery({
    queryKey: crewRequestsKey(project.id),
    queryFn: () => fetchCrewRequests(project.id),
  });
  const [inquiryChosen, setInquiry] = useState<
    (InquiryOpen & { slots?: Slot[] }) | null
  >(null);
  const [crewAsking, setCrewAsking] = useState<{
    addTo?: CrewRequest;
  } | null>(null);
  const [namesOf, setNamesOf] = useState<string | null>(null);
  const [withdrawing, setWithdrawing] = useState<CrewRequest | null>(null);
  const inquiryAsked = params.get("uitvraag");
  const inquiryOpen =
    inquiryChosen ?? inquiryFromAddress(inquiryAsked, inquiries.data);
  const closeInquiry = () => {
    setInquiry(null);
    if (inquiryAsked) {
      setParams(
        (current) => {
          const next = new URLSearchParams(current);
          next.delete("uitvraag");
          next.delete("verbinding");
          return next;
        },
        { replace: true },
      );
    }
  };
  const canHire =
    party.status === "ready" &&
    hasPermission(party.party.role, "booking.create", {
      isProjectLead: project.viewer === "project_lead",
    });
  // Crew aanvragen, bijvragen en intrekken: owner and planner. A project lead sees the requests and the names.
  const canRequestCrew =
    party.status === "ready" &&
    hasPermission(party.party.role, "crew_request.manage");
  const roleNames = useMemo(
    () => new Map((roles.data ?? []).map((r) => [r.id, r.name])),
    [roles.data],
  );

  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: planningKey(project.id) });
    await queryClient.invalidateQueries({ queryKey: projectKey(project.id) });
    await queryClient.invalidateQueries({
      queryKey: ["projectInquiries", project.id],
    });
    await queryClient.invalidateQueries({
      queryKey: crewRequestsKey(project.id),
    });
    await queryClient.invalidateQueries({
      queryKey: ["projectPeople", project.id],
    });
    await queryClient.invalidateQueries({ queryKey: ["inquiries"] });
  };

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
  if (roles.data.length === 0 || plan.shifts.length === 0) {
    // Asking goes per shift: first the roles and the shifts in Opzet (E4 4).
    return (
      <InlineNotice
        variant="neutral"
        title={text(roles.data.length === 0 ? "team.noRoles" : "team.noDays")}
        action={
          <Button size="sm" href={href("projectRoles", { id: project.id })}>
            {text("team.noDays.link.setup")}
          </Button>
        }
      />
    );
  }

  // The open places per day, in the order of the shifts.
  const places: OpenPlace[] = [...plan.shifts]
    .sort((a, b) => (a.startsAt < b.startsAt ? -1 : 1))
    .flatMap((shift) =>
      shift.needs
        .map((need) => ({
          slot: { shiftId: shift.id, roleId: need.roleId },
          shift,
          roleName: roleNames.get(need.roleId) ?? "",
          open: openPlaces(shift, need.roleId),
        }))
        .filter((p) => p.open > 0),
    );
  const days = [...new Set(places.map((p) => p.shift.day))];
  const slots: Slot[] = [...selected].map(slotFromKey);
  const toggle = (slot: Slot, on: boolean) =>
    setSelected((current) => {
      const next = new Set(current);
      if (on) next.add(slotKey(slot));
      else next.delete(slotKey(slot));
      return next;
    });
  const toggleDay = (day: string, on: boolean) =>
    setSelected((current) => {
      const next = new Set(current);
      for (const p of places.filter((x) => x.shift.day === day)) {
        if (on) next.add(slotKey(p.slot));
        else next.delete(slotKey(p.slot));
      }
      return next;
    });

  const done = async () => {
    setSelected(new Set());
    await refresh();
  };

  // What came back and waits on you: answers to assign, a concept, names of a supplier.
  const waiting = [
    ...inquiryWaiting(inquiries.data).map((w) => ({
      key: `inquiry-${w.kind}-${w.id}`,
      text:
        w.kind === "draft"
          ? text("team.waiting.inquiryDraft")
          : text("team.waiting.answers", { count: w.count }),
      action:
        w.kind === "draft" ? (
          canEdit && canHire ? (
            <Button
              size="sm"
              onClick={() => setInquiry({ kind: "draft", id: w.id })}
            >
              {text("team.waiting.inquiryDraft.action")}
            </Button>
          ) : null
        ) : (
          <Button
            size="sm"
            onClick={() => setInquiry({ kind: "answers", id: w.id })}
          >
            {text("team.waiting.answers.action")}
          </Button>
        ),
    })),
    ...waitingCrewNames(plan, crew.data).map((r) => ({
      key: `crew-names-${r.id}`,
      text: text("team.waiting.names", { supplier: r.supplierName }),
      action: (
        <Button size="sm" onClick={() => setNamesOf(r.id)}>
          {text("team.waiting.names.action")}
        </Button>
      ),
    })),
  ];

  const requestWord = (r: CrewRequest) => {
    const own = (crew.data?.slots ?? []).filter((s) => s.requestId === r.id);
    return text(`crewRequests.state.${r.word}` as TextKey, {
      filled: own.filter((s) => s.name !== null).length,
      total: own.length,
    });
  };
  const requestPlaces = (r: CrewRequest) =>
    (crew.data?.slots ?? []).filter((s) => s.requestId === r.id).length;
  const namesRequest = namesOf
    ? (crew.data?.requests.find((r) => r.id === namesOf) ?? null)
    : null;

  const sent = inquiries.data?.sent ?? [];
  const drafts = inquiries.data?.drafts ?? [];
  const requests = crew.data?.requests ?? [];

  return (
    <div data-tab="ask" className="flex flex-col gap-6">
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
      ) : (
        <p className="m-0 max-w-[720px] text-[14px] leading-[22px] text-text-secondary">
          {text("team.ask.lead")}
        </p>
      )}

      <WaitingList title={text("team.waiting.title")} items={waiting} />

      <Card
        title={text("team.ask.places")}
        as="h2"
        region
        flush
        footer={
          places.length > 0 ? (
            <>
              {selected.size > 0 && (
                <span className="flex items-center gap-2">
                  <span
                    data-ask-chosen={selected.size}
                    className="text-[13px] leading-5 font-medium"
                  >
                    {text("team.ask.chosen", { count: selected.size })}
                  </span>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setSelected(new Set())}
                  >
                    {text("team.select.clear")}
                  </Button>
                </span>
              )}
              {canEdit && (canHire || canRequestCrew) && (
                <span className="ml-auto flex flex-wrap gap-2">
                  {canRequestCrew && (
                    <Button
                      size="sm"
                      disabled={slots.length === 0}
                      onClick={() => setCrewAsking({})}
                    >
                      {text("team.ask.crew")}
                    </Button>
                  )}
                  {canHire && (
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => setInquiry({ kind: "new", slots })}
                    >
                      {text("team.ask.inquiry")}
                    </Button>
                  )}
                </span>
              )}
            </>
          ) : undefined
        }
      >
        {places.length === 0 ? (
          <p className="m-0 px-4 py-4 text-[14px] leading-[22px] text-text-secondary">
            {text("team.ask.places.none")}
          </p>
        ) : (
          <div className="flex flex-col">
            {days.map((day) => {
              const ofDay = places.filter((p) => p.shift.day === day);
              const all = ofDay.every((p) => selected.has(slotKey(p.slot)));
              return (
                <section
                  key={day}
                  data-ask-day={day}
                  className="border-b border-border-subtle last:border-b-0"
                >
                  <div className="flex min-h-11 items-center bg-surface-sunken/60 px-4 py-2">
                    {canEdit ? (
                      <Checkbox
                        name={`ask-day-${day}`}
                        checked={all}
                        onChange={(on) => toggleDay(day, on)}
                      >
                        <span className="font-semibold">{formatDay(day)}</span>
                      </Checkbox>
                    ) : (
                      <span className="text-[14px] leading-5 font-semibold">
                        {formatDay(day)}
                      </span>
                    )}
                  </div>
                  <ul className="m-0 list-none p-0">
                    {ofDay.map((p) => {
                      const key = slotKey(p.slot);
                      const chosen = selected.has(key);
                      const label = (
                        <span className="flex flex-wrap items-baseline gap-x-2">
                          <span className="font-medium">{p.roleName}</span>
                          <span className="text-text-secondary">
                            {shiftText(p.shift)}
                          </span>
                        </span>
                      );
                      return (
                        <li
                          key={key}
                          data-ask-place={key}
                          data-chosen={chosen ? "" : undefined}
                          className={cx(
                            "flex min-h-12 items-center justify-between gap-3 border-t border-border-subtle px-4 py-2 pl-10",
                            chosen && "bg-interactive-subtle",
                          )}
                        >
                          {canEdit ? (
                            <Checkbox
                              name={`ask-${key}`}
                              checked={chosen}
                              onChange={(on) => toggle(p.slot, on)}
                            >
                              {label}
                            </Checkbox>
                          ) : (
                            <span className="text-[14px] leading-[22px]">
                              {label}
                            </span>
                          )}
                          <span className="shrink-0 text-[13px] leading-5 font-semibold whitespace-nowrap text-accent-pink-fg tabular-nums">
                            {text("team.ask.place.open", { count: p.open })}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              );
            })}
          </div>
        )}
      </Card>

      <Card
        title={text("team.ask.inquiries")}
        as="h2"
        region
        flush
        count={drafts.length + sent.length || undefined}
      >
        {drafts.length + sent.length === 0 ? (
          <p className="m-0 px-4 py-4 text-[14px] leading-[22px] text-text-secondary">
            {text("team.ask.inquiries.none")}
          </p>
        ) : (
          <ul className="m-0 list-none p-0" data-ask-inquiries="">
            {drafts.map((d) => (
              <li
                key={d.id}
                data-ask-inquiry={d.id}
                className="flex min-h-14 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-border-subtle px-4 py-3 last:border-b-0"
              >
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-[14px] leading-5 font-medium">
                    {d.title ?? text("team.ask.inquiry.untitled")}
                  </span>
                  <span className="text-[13px] leading-5 text-text-secondary">
                    {text("team.ask.inquiry.draft")}
                  </span>
                </span>
                {canEdit && canHire && (
                  <Button
                    size="sm"
                    onClick={() => setInquiry({ kind: "draft", id: d.id })}
                  >
                    {text("team.ask.inquiry.continue")}
                  </Button>
                )}
              </li>
            ))}
            {sent.map((s) => (
              <li
                key={s.id}
                data-ask-inquiry={s.id}
                className="flex min-h-14 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-border-subtle px-4 py-3 last:border-b-0"
              >
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-[14px] leading-5 font-medium">
                    {s.title ?? text("team.ask.inquiry.untitled")}
                  </span>
                  <span className="text-[13px] leading-5 text-text-secondary">
                    {text("team.ask.inquiry.sent", {
                      date: formatMomentDate(s.sentAt),
                      answered: s.answered,
                      people: s.people,
                    })}
                  </span>
                </span>
                <Button
                  size="sm"
                  onClick={() => setInquiry({ kind: "answers", id: s.id })}
                >
                  {text("team.ask.inquiry.answers")}
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {(requests.length > 0 || canRequestCrew) && (
        <Card
          title={text("team.ask.requests")}
          as="h2"
          region
          flush
          count={requests.length || undefined}
        >
          {requests.length === 0 ? (
            <p className="m-0 px-4 py-4 text-[14px] leading-[22px] text-text-secondary">
              {text("team.ask.requests.none")}
            </p>
          ) : (
            <ul className="m-0 list-none p-0" data-ask-requests="">
              {requests.map((r) => {
                const runs = crewRequestRuns(r);
                return (
                  <li
                    key={r.id}
                    data-ask-request={r.id}
                    className="flex min-h-14 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-border-subtle px-4 py-3 last:border-b-0"
                  >
                    <span className="flex min-w-0 flex-col">
                      <span className="truncate text-[14px] leading-5 font-medium">
                        {r.supplierName}
                        <span className="font-normal text-text-secondary">
                          {` · ${requestWord(r)}`}
                        </span>
                      </span>
                      <span className="text-[13px] leading-5 text-text-secondary">
                        {text("team.ask.request.sent", {
                          date: formatMomentDate(r.sentAt),
                          count: requestPlaces(r),
                        })}
                      </span>
                    </span>
                    <span className="flex flex-wrap gap-2">
                      <Button size="sm" onClick={() => setNamesOf(r.id)}>
                        {text("team.ask.request.names")}
                      </Button>
                      {canRequestCrew && canEdit && runs && (
                        <>
                          <Button
                            size="sm"
                            disabled={slots.length === 0}
                            onClick={() => setCrewAsking({ addTo: r })}
                          >
                            {text("team.ask.request.more")}
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setWithdrawing(r)}
                          >
                            {text("team.ask.request.withdraw")}
                          </Button>
                        </>
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
          {canRequestCrew &&
            canEdit &&
            requests.some(crewRequestRuns) &&
            slots.length === 0 && (
              <p className="m-0 border-t border-border-subtle px-4 py-3 text-[13px] leading-5 text-text-secondary">
                {text("team.ask.request.more.choose")}
              </p>
            )}
        </Card>
      )}

      <div className="flex justify-end">
        <Button href={href("projectTeam", { id: project.id })}>
          {text("team.ask.next")}
        </Button>
      </div>

      {inquiryOpen && inquiryOpen.kind !== "answers" && canEdit && (
        <InquiryPanel
          open
          projectId={project.id}
          slots={inquiryOpen.kind === "new" ? (inquiryChosen?.slots ?? []) : []}
          inquiryId={inquiryOpen.kind === "draft" ? inquiryOpen.id : null}
          connections={params.getAll("verbinding")}
          lead={project.viewer === "project_lead"}
          onClose={closeInquiry}
          onSaved={() => {
            closeInquiry();
            void done();
          }}
          onSent={() => {
            closeInquiry();
            void done();
          }}
        />
      )}
      {inquiryOpen?.kind === "answers" && (
        <AnswersPanel
          open
          inquiryId={inquiryOpen.id}
          projectId={project.id}
          onClose={closeInquiry}
          onChanged={() => void refresh()}
        />
      )}
      {crewAsking && (
        <CrewRequestPanel
          open
          orgId={orgId}
          planning={plan}
          slots={slots}
          roleNames={roleNames}
          addTo={crewAsking.addTo}
          onClose={() => setCrewAsking(null)}
          onSent={() => {
            setCrewAsking(null);
            void done();
          }}
        />
      )}
      {namesRequest && crew.data && (
        <CrewNames
          request={namesRequest}
          crew={crew.data}
          lead={!canRequestCrew}
          onWithdraw={
            canRequestCrew && canEdit && crewRequestRuns(namesRequest)
              ? () => {
                  setNamesOf(null);
                  setWithdrawing(namesRequest);
                }
              : undefined
          }
          onClose={() => setNamesOf(null)}
        />
      )}
      {withdrawing && (
        <ConfirmDialog
          open
          onClose={() => setWithdrawing(null)}
          title={text("team.crew.cancelRequest.title")}
          body={
            <p className="m-0">
              {text("team.crew.cancelRequest.body", {
                supplier: withdrawing.supplierName,
              })}
            </p>
          }
          confirmVerb={text("team.crew.cancelRequest.confirm")}
          variant="danger"
          onConfirm={async () => {
            const result = await withdrawCrewRequest(withdrawing.id);
            if (!result.ok)
              throw new Error(result.error.reason ?? result.error.code);
            toast.confirm(text("team.crew.cancelRequest.done"));
            await refresh();
          }}
        />
      )}
    </div>
  );
}
