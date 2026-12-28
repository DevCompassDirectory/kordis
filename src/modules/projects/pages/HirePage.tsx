// E6 Persoon inhuren (ARCHITECTUUR 3.67): who, in which role, when and under which terms, as one action.
// Four blocks under each other and a summary with the buttons; what is known stands filled in. Where the form has
// room (a wide page) the summary stands beside the blocks and stays in view; in a panel and on a phone it follows
// them. As a page on a phone its buttons stand in the bar at the bottom of the page instead (rule 3), so sending is
// always in reach. Under Inhuur the step Inhuur stays marked, with Naar Inhuur on the line of the title. A concept opens with
// ?concept=, a person from the network with ?verbinding=, a cancelled job again with ?opnieuw= (2.8). After sending back to the tab Mensen.
// From Inhuur (J2, P.9) HireForms is a panel with the chosen shifts: the roles and the days follow from them, the
// invitation carries them, and after sending the panel closes over Inhuur (ARCHITECTUUR 3.100).
// Under a crew request (J12, E6 10, ARCHITECTUUR 3.109) the supplier hires a zzp'er from his crew for the chosen
// slots: the person and the slots are given, only leiding en toezicht is asked, and create-sub-booking assigns the
// slots and sends in one call. After sending back to the request.
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { useActiveParty } from "~/core/auth/activeParty";
import { HireGate } from "~/core/auth/HireGate";
import { useHireState } from "~/core/auth/hire";
import type { CertificateType } from "~/core/data/certificateTypes";
import { errorText } from "~/core/data/functionError";
import "~/core/i18n/hire";
import "~/core/i18n/roles";
import { addDays, today } from "~/core/i18n/format";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import { checkTerms, emptyTerms } from "~/core/patterns";
import { href } from "~/core/routing/paths";
import {
  Button,
  ErrorState,
  InlineNotice,
  Skeleton,
  useToast,
} from "~/core/ui";
import {
  type ChainAnswers,
  chainAnswered,
  chainAnswersFrom,
  chainArgs,
  createSubBooking,
  emptyChainAnswers,
  type CrewRequestHireRole,
  type LendingStatus,
} from "~/modules/projects/chain";
import { CrewRoleBlock } from "~/modules/projects/components/hire/CrewRoleBlock";
import { ChainQuestions } from "~/modules/projects/components/hire/ChainQuestions";
import { RoleBlock } from "~/modules/projects/components/hire/RoleBlock";
import { ChainShiftsBlock } from "~/modules/projects/components/hire/ChainShiftsBlock";
import {
  type ChosenShift,
  ShiftsBlock,
} from "~/modules/projects/components/hire/ShiftsBlock";
import { SendBlock } from "~/modules/projects/components/hire/SendBlock";
import { SendSummary } from "~/modules/projects/components/hire/SendSummary";
import { TermsBlock } from "~/modules/projects/components/hire/TermsBlock";
import { WhoBlock } from "~/modules/projects/components/hire/WhoBlock";
import {
  agreementsFor,
  type BookingDraft,
  type Candidate,
  defaultDeadline,
  fetchBookingCopy,
  fetchBookingDraft,
  fetchGapMonths,
  fetchHireContext,
  type HireContext,
  type HireForm,
  saveBookingDraft,
  sendBookingInvite,
} from "~/modules/projects/hire";
import {
  type PhoneActions,
  useProjectOutlet,
} from "~/modules/projects/pages/ProjectPage";
import { createRole, type ProjectRole } from "~/modules/projects/roles";
import { projectKey } from "~/modules/projects/useProject";
import {
  useCertificateTypes,
  useProjectRoles,
} from "~/modules/projects/useRoles";

export default function HirePage() {
  const party = useActiveParty();
  if (party.status !== "ready") return <Skeleton shape="card" />;
  return <Hire party={party.party} />;
}

function Hire({ party }: { party: Parameters<typeof useHireState>[0] }) {
  const text = useText();
  const { project, setPhoneActions } = useProjectOutlet();
  const [params] = useSearchParams();
  const conceptId = params.get("concept");
  const againId = conceptId === null ? params.get("opnieuw") : null;
  const orgId = party.orgId;
  const hire = useHireState(party);
  const context = useQuery({
    queryKey: ["hireContext", project.id],
    queryFn: () => fetchHireContext(project.id),
  });
  const roles = useProjectRoles(project.id, orgId);
  const types = useCertificateTypes();
  const gap = useQuery({
    queryKey: ["setting", "fast_route_max_gap_months"],
    queryFn: fetchGapMonths,
    staleTime: 60 * 60 * 1000,
  });
  const draft = useQuery({
    queryKey: ["bookingDraft", conceptId, againId],
    queryFn: () =>
      conceptId !== null
        ? fetchBookingDraft(conceptId, emptyTerms)
        : fetchBookingCopy(againId!, emptyTerms),
    enabled: conceptId !== null || againId !== null,
  });

  const failed =
    context.isError || roles.isError || types.isError || draft.isError;
  if (failed) {
    return (
      <ErrorState
        title={text("common.state.failed.title")}
        body={text("common.state.failed.body")}
        onRetry={() => void context.refetch()}
      />
    );
  }
  if (
    !context.data ||
    !roles.data ||
    !types.data ||
    ((conceptId !== null || againId !== null) && draft.data === undefined)
  ) {
    return context.data === null ? (
      <ErrorState title={text("common.error.notFound")} />
    ) : (
      <Skeleton shape="card" />
    );
  }
  // A new job asks the right to hire; a concept can always be opened (E00 2).
  if (conceptId === null && hire && !hire.canHire) {
    return (
      <div data-page="hire" className="flex max-w-[720px] flex-col gap-4">
        <h2 className="m-0 text-[15px] leading-6 font-semibold">
          {text("hire.title")}
        </h2>
        <HireGate state={hire}>
          <Button variant="primary">{text("project.hire")}</Button>
        </HireGate>
      </div>
    );
  }
  return (
    <HireForms
      key={conceptId ?? (againId ? `again-${againId}` : "new")}
      context={context.data}
      roles={roles.data}
      types={types.data}
      orgId={orgId}
      draft={draft.data ?? null}
      connectionId={params.get("verbinding")}
      roleId={params.get("rol")}
      gapMonths={gap.data ?? 0}
      onPhoneActions={setPhoneActions}
    />
  );
}

type Errors = Partial<
  Record<
    | "who"
    | "roles"
    | "dates"
    | "terms"
    | "note"
    | "deadline"
    | "supervision"
    | "shifts",
    string
  >
>;

/** From Inhuur: the chosen shifts, and what happens after sending. */
export interface HireShifts {
  shifts: ChosenShift[];
  onSent: () => void;
}

/** E6 under a crew request (J12): the supplier hires a zzp'er of his crew for the chosen slots. */
export interface HireCrewRequest {
  requestId: string;
  /** The company that asked. */
  orgName: string;
  crewMemberId: string;
  roles: CrewRequestHireRole[];
  lendingStatus: LendingStatus;
  /** For a supplier who is a zzp'er without the core module: the free dossiers left (E00 2). */
  freeDossiersLeft: number | null;
  onSent: () => void;
  /**
   * A slot had a zzp'er on his last shift: the jobs the supplier cancels first (cancel-booking), and the draft that was
   * saved, so that trying again sends that draft and leaves none behind.
   */
  onLastShift?: (bookingIds: string[], draftId: string) => void;
}

/** E6 in een keten (ARCHITECTUUR 3.77): under his own job, for the company above, with the two questions. */
export interface HireChain {
  parentId: string;
  orgName: string;
  lendingStatus: LendingStatus;
  /** His own shifts on the project (P.23): the other one comes on the ones he keeps chosen. Empty without shifts. */
  shifts: ChosenShift[];
}

const fieldKey: Record<string, TextKey> = {
  who: "hire.who.error",
  roles: "hire.role.error",
  dates: "hire.days.error",
  terms: "hire.terms.error",
  agreement: "hire.who.error",
  note: "hire.terms.deviate.error",
  deadline: "hire.send.deadline.error",
  supervision: "hire.chain.error",
};

/**
 * The standing agreement fills in by itself (E6 3): also when the form opens with the person already chosen, from
 * Inhuur or a concept. With more than one the first holds until the planner picks another.
 */
export function fillAgreement(
  candidates: Candidate[],
  merged: HireForm,
): HireForm {
  const who = merged.who;
  const candidate =
    who?.kind === "connection"
      ? candidates.find((c) => c.connectionId === who.connectionId)
      : null;
  const holds =
    candidate?.state === "active"
      ? agreementsFor(candidate, merged.startsOn, merged.roleIds)
      : [];
  if (holds.some((a) => a.id === merged.agreementId)) return merged;
  return { ...merged, agreementId: holds[0]?.id ?? null, deviate: false };
}

export function HireForms({
  chain = null,
  crewRequest = null,
  context,
  roles,
  types,
  orgId,
  draft,
  draftId = null,
  connectionId,
  startEmail = null,
  roleId,
  gapMonths,
  shifts = null,
  onPhoneActions,
}: {
  chain?: HireChain | null;
  crewRequest?: HireCrewRequest | null;
  shifts?: HireShifts | null;
  context: HireContext;
  roles: ProjectRole[];
  types: CertificateType[];
  orgId: string;
  draft: BookingDraft | null;
  /** A draft saved before without its form: saving and sending go on with it (a retry under a crew request). */
  draftId?: string | null;
  connectionId: string | null;
  /** Someone new, with a name and an address to start with: a replacement a zzp'er proposed (R.4, 3.139). */
  startEmail?: { email: string; name: string } | null;
  /** Persoon inhuren voor een rol, from the tab Mensen (?rol=). */
  roleId?: string | null;
  gapMonths: number;
  /** As a page: on a phone the buttons go to the bar at the bottom of the page (rule 3). Absent in a panel. */
  onPhoneActions?: (actions: PhoneActions | null) => void;
}) {
  const text = useText();
  const toast = useToast();
  const navigate = useNavigate();
  const [, setParams] = useSearchParams();
  const queryClient = useQueryClient();
  const project = context.project;
  const startCandidate = connectionId
    ? context.candidates.find((c) => c.connectionId === connectionId)
    : undefined;
  const [bookingId, setBookingId] = useState<string | null>(
    draft?.id ?? draftId,
  );
  // In a chain with shifts (P.23) the shifts come from his own job, all chosen to start with.
  const chainShifts = chain && chain.shifts.length > 0 ? chain.shifts : null;
  const startShifts = shifts?.shifts ?? chainShifts;
  const [chosen, setChosen] = useState<ChosenShift[]>(startShifts ?? []);
  const [form, setForm] = useState<HireForm>(() =>
    fillAgreement(
      context.candidates,
      draft?.form ?? {
        who: startCandidate
          ? { kind: "connection", connectionId: startCandidate.connectionId }
          : startEmail
            ? { kind: "email", email: startEmail.email, name: startEmail.name }
            : null,
        roleIds: shifts
          ? [...new Set(shifts.shifts.map((s) => s.roleId))]
          : roleId && roles.some((r) => r.id === roleId)
            ? [roleId]
            : [],
        startsOn: startShifts?.map((s) => s.day).sort()[0] ?? null,
        endsOn:
          startShifts
            ?.map((s) => s.day)
            .sort()
            .at(-1) ?? null,
        agreementId: null,
        deviate: false,
        terms: emptyTerms(),
        note: "",
        message: "",
        deadline: null,
      },
    ),
  );
  const [chainAnswers, setChainAnswers] = useState<ChainAnswers>(
    () =>
      chainAnswersFrom(draft?.supervision ?? null) ??
      (crewRequest
        ? { ...emptyChainAnswers(), contract: "self" }
        : emptyChainAnswers()),
  );
  const chainDraft = crewRequest
    ? { crewRequestId: crewRequest.requestId, answers: chainAnswers }
    : chain
      ? { parentId: chain.parentId, answers: chainAnswers }
      : null;
  const [errors, setErrors] = useState<Errors>({});
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState<"draft" | "send" | null>(null);
  const [failed, setFailed] = useState<string | null>(null);

  const who = form.who;
  const candidate =
    who?.kind === "connection"
      ? (context.candidates.find((c) => c.connectionId === who.connectionId) ??
        null)
      : null;
  const name =
    candidate?.personName ??
    (form.who?.kind === "email" ? form.who.name.trim() || form.who.email : "");
  const agreements =
    candidate?.state === "active"
      ? agreementsFor(candidate, form.startsOn, form.roleIds)
      : [];
  const agreement = agreements.find((a) => a.id === form.agreementId) ?? null;
  const withTerms = agreement === null || form.deviate;
  const termsErrors = tried && withTerms ? checkTerms(form.terms, "job") : {};
  const deadline =
    form.deadline ??
    (form.startsOn
      ? defaultDeadline(form.startsOn, context.deadlineDays)
      : null);

  // Always from the latest state: choosing a role also fills in the days, in the same moment.
  function update(next: Partial<HireForm>) {
    setForm((current) => withAgreement({ ...current, ...next }));
  }

  function withAgreement(merged: HireForm): HireForm {
    return fillAgreement(context.candidates, merged);
  }

  function check(): Errors {
    const e: Errors = {};
    if (!form.who) e.who = text("hire.who.error");
    if (form.roleIds.length === 0) e.roles = text("hire.role.error");
    else if (
      new Set(
        roles
          .filter((r) => form.roleIds.includes(r.id))
          .map((r) => r.countryCode),
      ).size > 1
    )
      e.roles = text("hire.role.error");
    if (
      !form.startsOn ||
      !form.endsOn ||
      form.endsOn < form.startsOn ||
      form.startsOn < project.startsOn ||
      form.endsOn > project.endsOn
    ) {
      e.dates = text("hire.days.error");
    }
    if (withTerms && Object.keys(checkTerms(form.terms, "job")).length > 0)
      e.terms = text("hire.terms.error");
    if (agreement && form.deviate && form.note.trim() === "")
      e.note = text("hire.terms.deviate.error");
    if (
      !deadline ||
      deadline < today() ||
      (form.startsOn !== null && deadline >= form.startsOn)
    )
      e.deadline = text("hire.send.deadline.error");
    if ((chain || crewRequest) && !chainAnswered(chainAnswers))
      e.supervision = text("hire.chain.error");
    if (shifts && chosen.length === 0) e.shifts = text("hire.shifts.error");
    if (chainShifts && chainAnswers.contract !== "direct" && chosen.length === 0)
      e.shifts = text("hire.chain.shifts.error");
    return e;
  }

  function problemOf(code: string, field: string | null): string {
    const key = field ? fieldKey[field] : undefined;
    if (code === "invalid_input" && field && key) {
      setErrors((current) => ({
        ...current,
        [field === "agreement" ? "who" : field]: text(key),
      }));
      return text(key);
    }
    const t = errorText({ code: code as never });
    return text(t.key, t.values);
  }

  async function save(includeTerms: boolean): Promise<string | null> {
    try {
      const outcome = await saveBookingDraft(
        project.id,
        bookingId,
        { ...form, deadline },
        includeTerms,
        chainArgs(chainDraft),
      );
      if (outcome.code !== "ok" || !("bookingId" in outcome)) {
        setFailed(
          problemOf(outcome.code, "field" in outcome ? outcome.field : null),
        );
        return null;
      }
      if (outcome.bookingId !== bookingId) {
        setBookingId(outcome.bookingId);
        // In the panel over Inhuur the address of the tab stays as it is.
        if (!shifts)
          setParams(
            (p) => {
              p.set("concept", outcome.bookingId);
              p.delete("verbinding");
              return p;
            },
            { replace: true },
          );
      }
      return outcome.bookingId;
    } catch {
      setFailed(text("common.error.generic"));
      return null;
    }
  }

  async function saveDraft() {
    setFailed(null);
    setErrors({});
    const e: Errors = {};
    if (!form.who) e.who = text("hire.who.error");
    if (!form.startsOn || !form.endsOn) e.dates = text("hire.days.error");
    if (Object.keys(e).length > 0) {
      setErrors(e);
      return;
    }
    // A concept keeps the terms only when they are complete; the rest stays for later.
    const termsDone =
      Object.keys(checkTerms(form.terms, "job")).length === 0 &&
      !(agreement && form.deviate && form.note.trim() === "");
    setBusy("draft");
    const id = await save(termsDone);
    setBusy(null);
    if (id) {
      await queryClient.invalidateQueries({ queryKey: ["bookingDraft", id] });
      toast.confirm(text("hire.draft.saved"));
    }
  }

  async function send() {
    setTried(true);
    setFailed(null);
    const e = check();
    setErrors(e);
    if (Object.keys(e).length > 0) return;
    setBusy("send");
    const id = await save(true);
    if (!id) {
      setBusy(null);
      return;
    }
    const result = crewRequest
      ? await createSubBooking(id, {
          slotIds: chosen.flatMap((s) => (s.slotId ? [s.slotId] : [])),
          crewMemberId: crewRequest.crewMemberId,
        })
      : chain
        ? await createSubBooking(
            id,
            null,
            chainShifts
              ? chosen.map((s) => ({ shiftId: s.shiftId, roleId: s.roleId }))
              : [],
          )
        : await sendBookingInvite(
            id,
            shifts
              ? chosen.map((s) => ({ shiftId: s.shiftId, roleId: s.roleId }))
              : [],
          );
    setBusy(null);
    if (
      !result.ok &&
      crewRequest?.onLastShift &&
      result.error.reason === "last_shift" &&
      (result.error.bookingIds ?? []).length > 0
    ) {
      crewRequest.onLastShift(result.error.bookingIds ?? [], id);
      return;
    }
    if (!result.ok) {
      setFailed(
        result.error.code === "unavailable"
          ? text("hire.send.failed")
          : problemOf(result.error.code, result.error.field ?? null),
      );
      return;
    }
    if (crewRequest) {
      toast.confirm(
        text("hire.crewRequest.done", { name, orgName: crewRequest.orgName }),
      );
      crewRequest.onSent();
      return;
    }
    if (shifts) {
      toast.confirm(text("hire.send.done.shifts", { name }));
      await queryClient.invalidateQueries({
        queryKey: ["projectPeople", project.id],
      });
      await queryClient.invalidateQueries({
        queryKey: ["hireContext", project.id],
      });
      shifts.onSent();
      return;
    }
    toast.confirm(
      result.data.mailed
        ? text("hire.send.done", { name })
        : text("hire.send.doneNoMail", { name }),
    );
    if (chain) {
      await queryClient.invalidateQueries({
        queryKey: ["crew", chain.parentId],
      });
      void navigate(href("job", { id: chain.parentId }));
      return;
    }
    await queryClient.invalidateQueries({ queryKey: projectKey(project.id) });
    await queryClient.invalidateQueries({
      queryKey: ["projectPeople", project.id],
    });
    await queryClient.invalidateQueries({
      queryKey: ["hireContext", project.id],
    });
    void navigate(href("projectTeam", { id: project.id }));
  }

  // As a page, Uitnodiging versturen and Als concept bewaren go to the page, which shows them only in the bar at
  // the bottom of a phone (PageShell actionPlacement bar); below 640 pixels the summary then hides its own. The
  // bar calls the latest send and saveDraft, with the form as it is now.
  const inBar = onPhoneActions !== undefined;
  const latest = useRef({ send, saveDraft });
  useEffect(() => {
    latest.current = { send, saveDraft };
  });
  const sendLabel = text("hire.send.submit");
  const draftLabel = text("hire.send.draft");
  useEffect(() => {
    if (!onPhoneActions) return;
    onPhoneActions({
      primary: {
        label: sendLabel,
        onClick: () => void latest.current.send(),
        loading: busy === "send",
        disabled: busy !== null,
      },
      secondary: {
        label: draftLabel,
        onClick: () => void latest.current.saveDraft(),
        loading: busy === "draft",
        disabled: busy !== null,
      },
    });
    return () => onPhoneActions(null);
  }, [onPhoneActions, busy, sendLabel, draftLabel]);

  async function newRole(roleName: string): Promise<string | null> {
    try {
      const id = await createRole(project.id, orgId, "new", null, {
        name: roleName,
        headcount: 1,
        startsOn: project.startsOn,
        endsOn: project.endsOn,
        countryCode: project.countryCode,
        certificates: [],
      });
      await queryClient.invalidateQueries({
        queryKey: ["projectRoles", project.id],
      });
      return id;
    } catch {
      toast.problem(text("common.error.generic"));
      return null;
    }
  }

  const missing =
    candidate?.sharesPassport === true &&
    draft?.missing !== null &&
    draft?.missing !== undefined &&
    draft.missing > 0;

  const free = crewRequest?.freeDossiersLeft ?? null;
  const freeUsed = errorText({ code: "cannot_hire", reason: "free_used" });

  const heading = "m-0 text-[15px] leading-6 font-semibold";
  const summaryValues = {
    who: form.who ? name : null,
    roles: roles.filter((r) => form.roleIds.includes(r.id)).map((r) => r.name),
    startsOn: form.startsOn,
    endsOn: form.endsOn,
    agreementName: agreement && !form.deviate ? agreement.name : null,
    terms:
      agreement && !form.deviate
        ? agreement.terms
        : withTerms
          ? form.terms
          : null,
    deadline,
  };
  // While nobody is chosen, a sentence with the name says deze persoon, never an empty name.
  const someone = name || text("hire.chain.someone");

  return (
    // A container, so the summary stands beside the blocks only where the form itself has room: on a wide page,
    // never in a panel (rule 7). Then it stays in view while you fill in.
    <div
      data-page="hire"
      data-chain={chain ? "" : undefined}
      data-crew-request={crewRequest ? crewRequest.requestId : undefined}
      className="@container flex flex-col gap-4"
    >
      {crewRequest ? (
        <div className="flex flex-col gap-1">
          <h2 className={heading}>
            {text("hire.crewRequest.title", { orgName: crewRequest.orgName })}
          </h2>
          <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
            {text("hire.crewRequest.body", {
              name: someone,
              orgName: crewRequest.orgName,
            })}
          </p>
          {free !== null &&
            (free > 0 ? (
              <p
                data-free-left={free}
                className="m-0 text-[13px] leading-5 text-text-secondary"
              >
                {text("app.hire.freeLeft", { count: free })}
              </p>
            ) : (
              <InlineNotice title={text(freeUsed.key, freeUsed.values)} />
            ))}
        </div>
      ) : chain ? (
        <div className="flex flex-col gap-1">
          <h2 className={heading}>
            {text("hire.chain.title", { orgName: chain.orgName })}
          </h2>
          <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
            {text("hire.chain.body", {
              name: someone,
              orgName: chain.orgName,
            })}
          </p>
        </div>
      ) : shifts ? null : (
        // The page under Inhuur: its title with the way back on the same line (rule 5).
        <div className="flex min-h-[34px] flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <h2 className={heading}>{text("hire.title")}</h2>
          <Button
            size="sm"
            variant="ghost"
            href={href("projectTeam", { id: project.id })}
          >
            {text("people.toTeam")}
          </Button>
        </div>
      )}
      <div className="grid max-w-[760px] gap-4 @3xl:max-w-none @3xl:grid-cols-[minmax(0,1fr)_17.5rem] @3xl:items-start">
        <div className="flex min-w-0 flex-col gap-4">
          {!crewRequest && (
            <WhoBlock
              candidates={context.candidates}
              who={form.who}
              onChange={(who) => update({ who })}
              startsOn={form.startsOn}
              endsOn={form.endsOn}
              error={errors.who}
            />
          )}
          {crewRequest && (
            <ChainQuestions
              answers={chainAnswers}
              onChange={setChainAnswers}
              name={someone}
              orgName={crewRequest.orgName}
              lendingStatus={crewRequest.lendingStatus}
              error={errors.supervision}
              supervisionOnly
            />
          )}
          {chain && (
            <ChainQuestions
              answers={chainAnswers}
              onChange={setChainAnswers}
              name={someone}
              orgName={chain.orgName}
              lendingStatus={chain.lendingStatus}
              error={errors.supervision}
            />
          )}
          {chainShifts && chainAnswers.contract !== "direct" && (
            <ChainShiftsBlock
              shifts={chainShifts}
              chosen={chosen}
              name={someone}
              error={errors.shifts}
              onChange={(next) => {
                // His job keeps a role of his own business: only the days follow the shifts (0098).
                setChosen(next);
                const days = next.map((s) => s.day).sort();
                update({ startsOn: days[0] ?? null, endsOn: days.at(-1) ?? null });
              }}
            />
          )}
          {shifts && (
            <ShiftsBlock
              shifts={chosen}
              error={errors.shifts}
              onRemove={(shiftId, roleId) => {
                const next = chosen.filter(
                  (s) => !(s.shiftId === shiftId && s.roleId === roleId),
                );
                setChosen(next);
                const days = next.map((s) => s.day).sort();
                update({
                  roleIds: [...new Set(next.map((s) => s.roleId))],
                  startsOn: days[0] ?? null,
                  endsOn: days.at(-1) ?? null,
                });
              }}
            />
          )}
          {chain && chainAnswers.contract === "direct" ? null : (
            <>
              {crewRequest ? (
                <CrewRoleBlock
                  roles={crewRequest.roles}
                  roleIds={form.roleIds}
                  orgName={crewRequest.orgName}
                  types={types}
                />
              ) : (
                <RoleBlock
                  roles={roles}
                  roleIds={form.roleIds}
                  onRoles={(roleIds) => update({ roleIds })}
                  onNewRole={newRole}
                  startsOn={form.startsOn}
                  endsOn={form.endsOn}
                  onDays={(startsOn, endsOn) => update({ startsOn, endsOn })}
                  project={project}
                  candidate={candidate}
                  types={types}
                  roleError={errors.roles}
                  daysError={errors.dates}
                />
              )}
              {crewRequest && (
                <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
                  {text("hire.crewRequest.terms", {
                    name,
                    orgName: crewRequest.orgName,
                  })}
                </p>
              )}
              <TermsBlock
                agreements={agreements}
                agreementId={form.agreementId}
                onAgreement={(agreementId) =>
                  setForm((f) => ({ ...f, agreementId, deviate: false }))
                }
                deviate={form.deviate}
                onDeviate={(deviate, start) =>
                  setForm((f) => ({
                    ...f,
                    deviate,
                    terms: deviate ? start : f.terms,
                  }))
                }
                terms={form.terms}
                onTerms={(terms) => setForm((f) => ({ ...f, terms }))}
                note={form.note}
                onNote={(note) => setForm((f) => ({ ...f, note }))}
                name={name}
                termsErrors={termsErrors}
                termsError={errors.terms}
                noteError={errors.note}
              />
              <SendBlock
                name={someone}
                message={form.message}
                onMessage={(message) => setForm((f) => ({ ...f, message }))}
                deadline={deadline}
                onDeadline={(value) =>
                  setForm((f) => ({ ...f, deadline: value }))
                }
                maxDeadline={form.startsOn ? addDays(form.startsOn, -1) : null}
                deadlineError={errors.deadline}
                blockers={draft?.fastRouteBlockers ?? null}
                gapMonths={gapMonths}
              />
            </>
          )}
        </div>
        {!(chain && chainAnswers.contract === "direct") && (
          <div className="min-w-0 @3xl:sticky @3xl:top-16">
            <SendSummary
              name={someone}
              summary={summaryValues}
              missing={missing}
              busy={busy}
              onDraft={() => void saveDraft()}
              onSend={() => void send()}
              failed={failed}
              withShifts={shifts !== null && crewRequest === null}
              withDraft={crewRequest === null}
              buttonsInBar={inBar}
            />
          </div>
        )}
      </div>
    </div>
  );
}
