// The jobs of a zzp'er (D2, F3, F4, ARCHITECTUUR 3.68). D2 reads through get-job-by-token, with the link;
// F3 and F4 through my_jobs and job_detail, with the session. Every answer goes through a function:
// respond-to-booking for yes and no, propose-terms and respond-to-terms for other terms, and
// post_booking_message for a message. The browser writes no booking itself.
import { type JobAbroad, jobAbroadFrom } from "~/core/data/abroad";
import { accessToken, callWithSession } from "~/core/auth/session";
import { callFunction, type FunctionResult } from "~/core/data/callFunction";
import { getSupabase } from "~/core/data/supabase";
import { fromRow, toRow, type TermsRow } from "~/core/patterns/terms/termsSchema";
import type { TextKey } from "~/core/i18n/resources";
import type { PresumptionInput, TermsValues } from "~/core/patterns/types";
import type { BookingState, PersonStep } from "~/core/status/enums";
import { personStep, personStepText, type StepFacts, stepInput } from "~/core/status/personStep";

function client() {
  const c = getSupabase();
  if (!c) throw new Error("Supabase is not configured");
  return c;
}

/** The step of the job, the same as on the tab Mensen (ARCHITECTUUR 3.69). */
export type Stage = PersonStep;

/** The step from the facts of booking_step_inputs, as the zzp'er sees it. */
function stageFrom(facts: unknown): Stage | null {
  return facts && typeof facts === "object" ? personStep(stepInput(facts as StepFacts, "worker")) : null;
}

export type RequiredStatus = "has" | "expires" | "missing" | "manual" | null;

export interface Required {
  typeKey: string;
  name: string;
  legalNote: string | null;
  status: RequiredStatus;
}

export interface Proposal {
  id: string;
  note: string | null;
  createdAt: string | null;
  previous: TermsValues | null;
}

export interface Job {
  id: string;
  state: "sent" | "accepted" | "declined" | "cancelled";
  projectId: string;
  projectName: string;
  locationName: string | null;
  city: string | null;
  countryCode: string;
  startsOn: string;
  endsOn: string;
  orgName: string;
  contactName: string | null;
  /** De projectleider op locatie, only once the job is accepted (ARCHITECTUUR 3.98). */
  onSite: { name: string | null; phone: string | null; email: string | null } | null;
  responseDeadline: string | null;
  termsConfirmedAt: string | null;
  cancelledAt: string | null;
  cancelledBySide: "hiring_org" | "worker" | null;
  cancelReason: string | null;
  past: boolean;
  roles: Array<{ name: string; startsOn: string; endsOn: string }>;
  terms: TermsValues | null;
  agreement: { name: string; signedAt: string; deviates: boolean } | null;
  required: Required[];
  /** What is asked abroad (D2 5), read only on D2. Null in the Netherlands or when not given. */
  abroad: JobAbroad | null;
  /** Null without an account: then D2 shows only the list. */
  intakeValid: boolean | null;
  /** His own proposal, open at the company. */
  proposal: Proposal | null;
  /** What the company proposed back. */
  counter: Proposal | null;
  /** His other signed agreements with this company. */
  agreements: Array<{ id: string; name: string }>;
  presumption: PresumptionInput;
  stage: Stage | null;
  messages: Message[];
  /** The shifts of the job (P.10), from job_shifts (0079). Empty for a job without shifts. */
  shifts: JobShift[];
  /** The open proposals on days and times, of either side. */
  shiftProposals: ShiftProposal[];
  /**
   * A job of a crew supplier under a request (J12, P.13b): his opdrachtgever is the supplier, so no other days or times
   * to propose and no chat of the project (F4 9, J4 7, ARCHITECTUUR 3.109). From job_view (crewRequestId).
   */
  crewJob: boolean;
  /** A job of someone taken along in a chain (P.23): his opdrachtgever is the zzp'er above, so no other days or times. */
  takenAlong: boolean;
}

export interface JobShift {
  /** The id of his place on the shift: what he answers, signs off or proposes for. */
  id: string;
  shiftId: string;
  name: string;
  day: string;
  startsAt: string;
  endsAt: string;
  /** With awaiting_times: the times the company asks. */
  newStartsAt: string | null;
  newEndsAt: string | null;
  state: "invited" | "accepted" | "awaiting_times" | "signed_off" | "removed";
  confirmed: boolean;
  confirmedAt: string | null;
  roleName: string;
  removedAt: string | null;
  started: boolean;
  /** Only he sees this (job.shifts.clash.note). */
  clash: { kind: "job"; orgName: string } | { kind: "block" } | { kind: "own" } | null;
}

export interface ShiftProposalLine {
  lineId: string;
  /** Empty for a day he adds (P.21): it becomes a shift only when the company says Akkoord. */
  shiftId: string | null;
  name: string | null;
  day: string;
  kind: "times" | "cannot" | "extra" | "day";
  askedStartsAt: string | null;
  askedEndsAt: string | null;
  startsAt: string | null;
  endsAt: string | null;
}

export interface ShiftProposal {
  id: string;
  side: "hiring_org" | "worker";
  createdAt: string;
  lines: ShiftProposalLine[];
}

export interface Message {
  id: string;
  body: string;
  createdAt: string;
  mine: boolean;
  senderName: string;
}

type Raw = Record<string, unknown>;
const str = (v: unknown): string | null => (typeof v === "string" ? v : null);
const terms = (v: unknown): TermsValues | null => (v && typeof v === "object" ? fromRow(v as TermsRow) : null);

function proposalFrom(v: unknown): Proposal | null {
  if (!v || typeof v !== "object") return null;
  const p = v as Raw;
  return { id: String(p.id), note: str(p.note), createdAt: str(p.createdAt), previous: terms(p.previous) };
}

function presumptionFrom(v: unknown, startsOn: string): PresumptionInput {
  if (!v || typeof v !== "object") return { startsOn, threshold: null };
  const t = v as Raw;
  return {
    startsOn,
    threshold: {
      cents: Number(t.cents),
      source: { note: str(t.sourceNote) ?? "", version: str(t.version) ?? "", lastCheckedAt: str(t.lastCheckedAt) ?? "", url: str(t.sourceUrl) },
    },
  };
}

/** A job as the database gives it, in the shape of the pages. */
function onSiteFrom(raw: unknown): Job["onSite"] {
  if (!raw || typeof raw !== "object") return null;
  const c = raw as Raw;
  const on = { name: str(c.name), phone: str(c.phone), email: str(c.email) };
  return on.name || on.phone || on.email ? on : null;
}

export function jobFrom(raw: unknown): Job | null {
  if (!raw || typeof raw !== "object") return null;
  const j = raw as Raw;
  const startsOn = String(j.startsOn);
  const agreement = j.agreement as Raw | null;
  return {
    id: String(j.id),
    state: j.state as Job["state"],
    projectId: String(j.projectId),
    projectName: String(j.projectName ?? ""),
    locationName: str(j.locationName),
    city: str(j.city),
    countryCode: String(j.countryCode ?? "NL"),
    startsOn,
    endsOn: String(j.endsOn),
    orgName: String(j.orgName ?? ""),
    abroad: jobAbroadFrom(j.abroad),
    contactName: str(j.contactName),
    onSite: onSiteFrom(j.contact),
    responseDeadline: str(j.responseDeadline),
    termsConfirmedAt: str(j.termsConfirmedAt),
    cancelledAt: str(j.cancelledAt),
    cancelledBySide: (j.cancelledBySide as Job["cancelledBySide"]) ?? null,
    cancelReason: str(j.cancelReason),
    past: j.past === true,
    roles: Array.isArray(j.roles) ? (j.roles as Job["roles"]) : [],
    terms: terms(j.terms),
    agreement: agreement ? { name: String(agreement.name), signedAt: String(agreement.signedAt), deviates: agreement.deviates === true } : null,
    required: Array.isArray(j.required) ? (j.required as Required[]) : [],
    intakeValid: typeof j.intakeValid === "boolean" ? j.intakeValid : null,
    proposal: proposalFrom(j.proposal),
    counter: proposalFrom(j.counter),
    agreements: Array.isArray(j.agreements) ? (j.agreements as Job["agreements"]) : [],
    presumption: presumptionFrom(j.threshold, startsOn),
    stage: stageFrom(j.step),
    messages: Array.isArray(j.messages) ? (j.messages as Message[]) : [],
    shifts: Array.isArray(j.shifts) ? (j.shifts as JobShift[]) : [],
    shiftProposals: Array.isArray(j.shiftProposals) ? (j.shiftProposals as ShiftProposal[]) : [],
    crewJob: typeof j.crewRequestId === "string" || j.crewJob === true,
    takenAlong: j.takenAlong === true,
  };
}

// ---------------------------------------------------------------- the shifts (P.10), through answer-shifts

/** What he ticked and unticked: before Accepteren, or for shifts added later (Shifts erbij). */
export function answerShifts(bookingId: string, accept: string[], decline: string[]) {
  return callWithSession<{ mailed: number }>("answer-shifts", { action: "answer", bookingId, accept, decline });
}

/** Akkoord or Kan ik niet on one changed shift. */
export function answerShiftChange(assignmentId: string, accept: boolean) {
  return callWithSession<{ mailed: number }>("answer-shifts", { action: "change", assignmentId, accept });
}

export type TimesLine =
  | { shiftId: string; kind: "times"; starts: string; ends: string }
  | { shiftId: string; kind: "cannot" | "extra" }
  | { kind: "day"; day: string; starts: string; ends: string };

/** Andere dagen of tijden voorstellen. */
export function proposeShiftTimes(bookingId: string, lines: TimesLine[]) {
  return callWithSession<{ proposalId: string; mailed: number }>("answer-shifts", { action: "propose", bookingId, lines });
}

/** Akkoord or Afwijzen on a proposal of the other side. */
export function respondShiftProposal(proposalId: string, accept: boolean) {
  return callWithSession<{ mailed: number }>("answer-shifts", { action: "respond", proposalId, accept });
}

/** Afmelden for one or more shifts, without a reason. */
export function signOffShifts(assignmentIds: string[], proposal?: { name: string; email: string }) {
  return callWithSession<{ mailed: number; proposalId?: string }>("answer-shifts", {
    action: "signOff",
    assignmentIds,
    ...(proposal ? { proposal } : {}),
  });
}

/** Why the database refused a proposal: himself, or someone already on those shifts (0109). */
export function proposalRefusal(result: FunctionResult<unknown>): "self" | "taken" | null {
  if (result.ok || result.error.code !== "invalid_input") return null;
  return result.error.reason === "self" || result.error.reason === "taken" ? result.error.reason : null;
}

export type ReplacementState = "open" | "taken" | "declined" | "lapsed";

/** What he proposed when he signed off (F4, 0109): never whether the company already knows that person. */
export interface MyReplacement {
  id: string;
  name: string;
  state: ReplacementState;
  shiftIds: string[];
  createdAt: string;
}

/** A replacement proposed by someone he took along (KE-5, 0109): he decides, as the company does for its own. */
export interface ChainReplacement {
  id: string;
  bookingId: string;
  proposerName: string;
  name: string;
  email: string;
  connectionId: string | null;
  shiftIds: string[];
  createdAt: string;
}

export async function fetchChainReplacements(bookingId: string): Promise<ChainReplacement[]> {
  const { data, error } = await client().rpc("booking_chain_replacement_proposals", { p_booking: bookingId });
  if (error) throw error;
  return (data ?? []) as unknown as ChainReplacement[];
}

/** Uitnodigen or Dit keer niet (decide-replacement): the database decides who may. */
export function decideChainReplacement(proposalId: string, decision: "take" | "decline") {
  return callWithSession<{ result: "taken" | "declined"; connectionId?: string | null; email?: string; name?: string }>(
    "decide-replacement",
    { proposalId, decision },
  );
}

export async function fetchMyReplacements(bookingId: string): Promise<MyReplacement[]> {
  const { data, error } = await client().rpc("booking_replacement_proposals", { p_booking: bookingId });
  if (error) throw error;
  return ((data ?? []) as unknown as MyReplacement[]).map((r) => ({
    id: r.id,
    name: r.name,
    state: r.state,
    shiftIds: r.shiftIds ?? [],
    createdAt: r.createdAt,
  }));
}

/** The shifts he still holds and that have not begun: what he can sign off. */
export const signableShifts = (job: Job) => job.shifts.filter((s) => (s.state === "accepted" || s.state === "awaiting_times") && !s.started);

/**
 * He reads the chat of the project from his first accepted shift (J4 7, F4 10); a job without shifts once it is
 * accepted. The database decides in the end: conversation_messages_for gives nothing to who does not read along.
 */
export const chatOpen = (job: Pick<Job, "state" | "shifts">) =>
  job.state === "accepted" && (job.shifts.length === 0 || job.shifts.some((s) => s.state === "accepted" || s.state === "awaiting_times"));

// ---------------------------------------------------------------- D2, with the link

export type JobLink =
  | { state: "open"; status: "ok" | "wrong_account" | "no_worker_account"; email: string; expiresAt: string | null; hasAccount: boolean; job: Job }
  | { state: "used"; bookingId: string | null; usedAt: string; inviterName: string | null }
  | { state: "revoked"; bookingId: string | null; inviterName: string | null }
  | { state: "expired"; inviterName: string | null }
  | { state: "blocked" | "invalid" };

export async function viewJob(token: string): Promise<FunctionResult<JobLink>> {
  const result = await callWithSession<Raw>("get-job-by-token", { token });
  if (!result.ok) return result;
  const d = result.data;
  if (d.state === "open") {
    const job = jobFrom(d.job);
    if (!job) return { ok: true, data: { state: "invalid" } };
    return {
      ok: true,
      data: { state: "open", status: (d.status as "ok") ?? "ok", email: String(d.email ?? ""), expiresAt: str(d.expiresAt), hasAccount: d.hasAccount === true, job },
    };
  }
  const inviterName = str(d.inviterName);
  if (d.state === "used") return { ok: true, data: { state: "used", bookingId: str(d.bookingId), usedAt: String(d.usedAt ?? ""), inviterName } };
  if (d.state === "revoked") return { ok: true, data: { state: "revoked", bookingId: str(d.bookingId), inviterName } };
  if (d.state === "expired") return { ok: true, data: { state: "expired", inviterName } };
  return { ok: true, data: { state: d.state === "blocked" ? "blocked" : "invalid" } };
}

export type Answer = { token: string } | { bookingId: string };

/** Accepteren, always with a session (D2 4). */
export function acceptJob(answer: Answer): Promise<FunctionResult<{ bookingId: string }>> {
  return callWithSession("respond-to-booking", { action: "accept", ...answer });
}

/** Afwijzen: with only the link, or in the app with the session. */
export async function declineJob(answer: Answer, reason: string): Promise<FunctionResult<{ bookingId: string }>> {
  const body = { action: "decline", ...answer, ...(reason.trim() ? { reason: reason.trim() } : {}) };
  return callFunction("respond-to-booking", body, { accessToken: "token" in answer ? null : await accessToken() });
}

/** Andere afspraken voorstellen: new values, or another signed agreement of his with this company. */
export function proposeJobTerms(input: { bookingId: string; terms?: TermsValues; agreementId?: string; note?: string }) {
  const { terms: values, note, ...rest } = input;
  return callWithSession<{ bookingId: string; proposalId: string }>("propose-terms", {
    ...rest,
    ...(values ? { terms: toRow(values) } : {}),
    ...(note?.trim() ? { note: note.trim() } : {}),
  });
}

/** The company answers a proposal of the zzp'er (E4.1). */
export function respondJobTerms(proposalId: string, action: "accept" | "decline") {
  return callWithSession<{ bookingId: string }>("respond-to-terms", { proposalId, action, kind: "job" });
}

// ---------------------------------------------------------------- F3 and F4, with the session

export interface JobRow {
  id: string;
  projectName: string;
  orgName: string;
  city: string | null;
  countryCode: string;
  startsOn: string;
  endsOn: string;
  roles: string[];
  stage: Stage;
  responseDeadline: string | null;
  past: boolean;
}

export async function fetchMyJobs(orgId: string): Promise<JobRow[]> {
  const { data, error } = await client().rpc("my_jobs", { p_org: orgId });
  if (error) throw error;
  return (Array.isArray(data) ? (data as Raw[]) : []).map((r) => ({ ...(r as unknown as JobRow), stage: stageFrom(r.step) ?? "invited" }));
}

export async function fetchJob(id: string): Promise<Job | null> {
  const { data, error } = await client().rpc("job_detail", { p_booking: id });
  if (error) throw error;
  return jobFrom(data);
}

/** A message at a job, from either side: post-booking-message keeps it and tells the other side. */
export async function postMessage(bookingId: string, body: string): Promise<"ok" | "invalid_input" | "not_found"> {
  const result = await callWithSession<{ bookingId: string }>("post-booking-message", { bookingId, body });
  if (result.ok) return "ok";
  if (result.error.code === "invalid_input" || result.error.code === "not_found") return result.error.code;
  throw new Error(result.error.code);
}

/** Ik kan toch niet (F4): the job is cancelled from his side, with a message to the company. */
export async function withdrawJob(bookingId: string, message: string): Promise<FunctionResult<{ bookingId: string }>> {
  return callWithSession("cancel-booking", { bookingId, reason: message.trim() });
}

export interface JobProposal {
  proposalId: string;
  bookingId: string;
  personName: string;
  note: string | null;
  createdAt: string;
  terms: TermsValues | null;
  previous: TermsValues | null;
}

export async function fetchJobProposals(projectId: string): Promise<JobProposal[]> {
  const { data, error } = await client().rpc("job_proposals", { p_project: projectId });
  if (error) throw error;
  return (Array.isArray(data) ? (data as Raw[]) : []).map((p) => ({
    proposalId: String(p.proposalId),
    bookingId: String(p.bookingId),
    personName: String(p.personName ?? ""),
    note: str(p.note),
    createdAt: String(p.createdAt),
    terms: terms(p.terms),
    previous: terms(p.previous),
  }));
}

// ---------------------------------------------------------------- F3

export type Tab = "waiting" | "upcoming" | "past" | "closed";

// What waits for him: his answer, a proposal back, something to deliver, or his signature.
const waitsOnMe: Stage[] = ["invited", "proposal_back", "waiting_worker", "awaiting_signature"];

/** In which tab of F3 a job stands. */
export function tabOf(job: Pick<JobRow, "stage" | "past">): Tab {
  if (job.stage === "declined" || job.stage === "cancelled") return "closed";
  if (job.past) return "past";
  return waitsOnMe.includes(job.stage) ? "waiting" : "upcoming";
}

/** The word of the stand and the button for it (F3 8): the words of the worker for the shared step. */
export function stageWords(stage: Stage): { label: TextKey; action: TextKey | null } {
  return personStepText(stage, "worker");
}

/** The name of a country by its code: Duitsland for DE. */
export const countryKey = (code: string) => `common.country.${code.toLowerCase()}` as TextKey;

export type JobTodoItem =
  | { kind: "certificate"; name: string; done: boolean }
  | { kind: "intake"; done: boolean }
  | { kind: "document"; id: string; name: string; requestId: string | null; done: boolean };

/** What is still needed after the yes (D2 8): certificates, the intake and the documents of the project he signs. */
export function todoOf(job: Job, documents: JobDocument[] = []): JobTodoItem[] {
  const certificates = job.required
    .filter((r) => r.status !== "manual")
    .map((r) => ({ kind: "certificate" as const, name: r.name, done: r.status === "has" }));
  const toSign = documents
    .filter((d) => d.state === "sign" || d.state === "signed")
    .map((d) => ({ kind: "document" as const, id: d.id, name: d.title, requestId: d.requestId, done: d.state === "signed" }));
  return [...certificates, { kind: "intake" as const, done: job.intakeValid === true }, ...toSign];
}

export interface JobDossier {
  id: string;
  state: "locked" | "withdrawn";
  outcome: "independent" | "attention" | "doubt";
  withdrawnAt: string | null;
  withdrawnReason: string | null;
}

/** The newest dossier of the job he may read: only after locking (dossiers_select, F4 7). Null before. */
export async function fetchJobDossier(bookingId: string): Promise<JobDossier | null> {
  const { data, error } = await client()
    .from("dossiers")
    .select("id, state, outcome, withdrawn_at, withdrawn_reason")
    .eq("booking_id", bookingId)
    .neq("state", "draft")
    .order("created_at", { ascending: false })
    .limit(1);
  if (error) throw error;
  const row = (data as Array<Record<string, string | null>> | null)?.[0];
  if (!row) return null;
  return {
    id: String(row.id),
    state: row.state as JobDossier["state"],
    outcome: row.outcome as JobDossier["outcome"],
    withdrawnAt: row.withdrawn_at ?? null,
    withdrawnReason: row.withdrawn_reason ?? null,
  };
}

// ------------------------------------------------------------------ Mijn mensen (F4 9, step 2.15)

export interface CrewMember {
  bookingId: string;
  state: BookingState;
  name: string;
  startsOn: string;
  endsOn: string;
  roleNames: string[];
}

/** The people he takes along on this job: only his own sub-bookings, as crew_for_job gives them. */
export async function fetchCrew(jobId: string): Promise<CrewMember[]> {
  const { data, error } = await client().rpc("crew_for_job" as never, { p_parent: jobId } as never);
  if (error) throw error;
  const rows = (data ?? []) as Array<{ booking_id: string; state: CrewMember["state"]; name: string | null; starts_on: string; ends_on: string; role_names: string[] | null }>;
  return rows.map((r) => ({ bookingId: r.booking_id, state: r.state, name: r.name ?? "", startsOn: r.starts_on, endsOn: r.ends_on, roleNames: r.role_names ?? [] }));
}

export type JobDocumentState = "read" | "sign" | "signed" | "declined" | "expired";

/** A document of the project for this job (F4 3): to read, or with where his signature stands. */
export interface JobDocument {
  id: string;
  title: string;
  filePath: string;
  state: JobDocumentState;
  /** Only while it waits on his signature. */
  requestId: string | null;
}

export async function fetchJobDocuments(bookingId: string): Promise<JobDocument[]> {
  const { data, error } = await client().rpc("job_documents", { p_booking: bookingId });
  if (error) throw error;
  return ((data ?? []) as { id: string; title: string; filePath: string; state: string; requestId: string | null }[]).map((d) => ({
    id: d.id,
    title: d.title,
    filePath: d.filePath,
    state: d.state === "awaiting_signature" ? "sign" : (d.state as JobDocumentState),
    requestId: d.requestId,
  }));
}
