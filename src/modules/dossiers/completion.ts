// Afronden per persoon (E9, step 2.9, ARCHITECTUUR 3.70): the page reads everything through dossier_completion,
// which leaves the direction of every answer out. Each answer is saved and confirmed at once through
// set_dossier_answer; the outcome is counted by evaluate-dossier, never here.
import { callWithSession } from "~/core/auth/session";
import type { FunctionResult } from "~/core/data/callFunction";
import { getSupabase } from "~/core/data/supabase";
import type { SourceRef } from "~/core/patterns/types";

function client() {
  const c = getSupabase();
  if (!c) throw new Error("Supabase is not configured");
  return c;
}

export type AnswerSource = "role" | "deviation" | "chosen" | "person";
export type Fact = "terms_origin" | "rate_unit" | "rate" | "intake" | "intake_and_inquiries";

export interface RoleAnswer {
  roleId: string;
  roleName: string;
  value: string;
  note: string | null;
  /** Who answered on the role, by name, and when (P.11a). */
  answeredBy?: string | null;
  answeredAt?: string | null;
}

/** How an answer was confirmed (P.11a, ARCHITECTUUR 3.105): a tap, Ik heb alles gelezen, or for more people of a role. */
export type ConfirmedHow = "single" | "all_person" | "all_role";

/** The facts of one agreement as question 7, 8 and 9 show them (booking_terms_facts with the price). */
export interface TermsFacts {
  termsBy: string | null;
  adjustedBy: string | null;
  deviates: boolean;
  rateUnit: "hour" | "day" | "fixed" | null;
  rateCents: number | null;
}

export interface CompletionAnswer {
  value: string;
  note: string | null;
  source: AnswerSource;
  confirmed: boolean;
  confirmedHow: ConfirmedHow | null;
  confirmedBy: string | null;
  confirmedAt: string | null;
}

/** Someone else of a role, for Ook voor de andere (P.11a). A reason means he cannot be included. */
export interface OtherPerson {
  bookingId: string;
  dossierId: string | null;
  personName: string;
  facts: TermsFacts;
  fingerprint: string | null;
  sameFacts: boolean;
  reason: "not_accepted" | "locked" | "role_open" | "multi_role" | null;
}

export interface OtherRole {
  roleId: string;
  roleName: string;
  roleAnsweredAt: string | null;
  people: OtherPerson[];
}

export interface CompletionQuestion {
  id: string;
  number: number;
  viewpointName: string;
  question: string;
  help: string | null;
  scope: "role" | "person";
  /** 7, 8 and 9: always open, never taken over from the role (DOSSIER 3.4). */
  open: boolean;
  fact: Fact | null;
  options: Array<{ value: string; label: string }>;
  hints: string[];
  roleAnswers: RoleAnswer[] | null;
  answer: CompletionAnswer | null;
}

export interface IntakeSummary {
  /** The day it was filled in. */
  filledOn: string;
  clients: string[];
  share: string[];
  acquisition: string[];
  declines: string[];
}

export interface Completion {
  state: "draft";
  id: string;
  bookingId: string;
  bookingState: string;
  projectId: string;
  /** In a chain (P.23): the job above, of whoever took this person along. Back there, not to the project. */
  parentBookingId: string | null;
  projectName: string;
  /** The days of the job, for the head (O.62). */
  startsOn: string | null;
  endsOn: string | null;
  personName: string;
  roles: Array<{ id: string; name: string }>;
  hasOutcome: boolean;
  remindedToday: boolean;
  roleChanged: boolean;
  /** The newest role answer and the fingerprint of the agreement, sent back unchanged to refuse a stale confirm. */
  roleAnsweredAt: string | null;
  termsFingerprint: string | null;
  others: OtherRole[];
  intakeVisible: boolean;
  intake: IntakeSummary | null;
  source: SourceRef;
  facts: {
    termsBy: string | null;
    adjustedBy: string | null;
    deviates: boolean;
    rateUnit: "hour" | "day" | "fixed" | null;
    rateCents: number | null;
    inquiries: { asked: number; declined: number } | null;
  };
  questions: CompletionQuestion[];
}

export type CompletionResult = Completion | { state: "locked"; id: string; bookingId: string } | null;

type Raw = Record<string, unknown>;
const str = (v: unknown) => (typeof v === "string" ? v : null);
const num = (v: unknown) => (typeof v === "number" ? v : null);
const rateUnit = (v: unknown) => (v === "hour" || v === "day" || v === "fixed" ? v : null);
const strs = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);

export function termsFactsFrom(raw: unknown): TermsFacts {
  const f = (raw && typeof raw === "object" ? raw : {}) as Raw;
  return { termsBy: str(f.termsBy), adjustedBy: str(f.adjustedBy), deviates: f.deviates === true, rateUnit: rateUnit(f.rateUnit), rateCents: num(f.rateCents) };
}

const reasons = ["not_accepted", "locked", "role_open", "multi_role"] as const;

function othersFrom(raw: unknown): OtherRole[] {
  return (Array.isArray(raw) ? (raw as Raw[]) : []).map((role) => ({
    roleId: String(role.roleId),
    roleName: String(role.roleName ?? ""),
    roleAnsweredAt: str(role.roleAnsweredAt),
    people: (Array.isArray(role.people) ? (role.people as Raw[]) : []).map((p) => ({
      bookingId: String(p.bookingId),
      dossierId: str(p.dossierId),
      personName: String(p.personName ?? ""),
      facts: termsFactsFrom(p.facts),
      fingerprint: str(p.fingerprint),
      sameFacts: p.sameFacts === true,
      reason: reasons.find((r) => r === p.reason) ?? null,
    })),
  }));
}

function answerFrom(raw: unknown): CompletionAnswer | null {
  if (!raw || typeof raw !== "object") return null;
  const a = raw as Raw;
  const how = a.confirmedHow;
  return {
    value: String(a.value),
    note: str(a.note),
    source: (str(a.source) ?? "role") as AnswerSource,
    confirmed: a.confirmed === true,
    confirmedHow: how === "single" || how === "all_person" || how === "all_role" ? how : null,
    confirmedBy: str(a.confirmedBy),
    confirmedAt: str(a.confirmedAt),
  };
}

/** What the page gets. Tolerant of what the database leaves out; never a direction. */
export function completionFrom(raw: unknown): CompletionResult {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Raw;
  if (r.state === "locked") return { state: "locked", id: String(r.id), bookingId: String(r.bookingId) };
  const facts = (r.facts ?? {}) as Raw;
  const terms = (facts.terms ?? {}) as Raw;
  const source = (r.source ?? {}) as Raw;
  const intake = r.intake && typeof r.intake === "object" ? (r.intake as Raw) : null;
  const inquiries = facts.inquiries && typeof facts.inquiries === "object" ? (facts.inquiries as Raw) : null;
  return {
    state: "draft",
    id: String(r.id),
    bookingId: String(r.bookingId),
    bookingState: String(r.bookingState),
    projectId: String(r.projectId),
    parentBookingId: typeof r.parentBookingId === "string" ? r.parentBookingId : null,
    projectName: String(r.projectName ?? ""),
    startsOn: str(r.startsOn),
    endsOn: str(r.endsOn),
    personName: String(r.personName ?? ""),
    roles: Array.isArray(r.roles) ? (r.roles as Array<{ id: string; name: string }>) : [],
    hasOutcome: r.hasOutcome === true,
    remindedToday: r.remindedToday === true,
    roleChanged: r.roleChanged === true,
    roleAnsweredAt: str(r.roleAnsweredAt),
    termsFingerprint: str(r.termsFingerprint),
    others: othersFrom(r.others),
    intakeVisible: r.intakeVisible === true,
    intake: intake
      ? { filledOn: String(intake.filledAt ?? "").slice(0, 10), clients: strs(intake.clients), share: strs(intake.share), acquisition: strs(intake.acquisition), declines: strs(intake.declines) }
      : null,
    source: {
      note: String(source.note ?? ""),
      version: String(source.version ?? ""),
      lastCheckedAt: String(source.lastCheckedAt ?? "").slice(0, 10),
      url: str(source.url),
    },
    facts: {
      termsBy: str(facts.termsBy),
      adjustedBy: str(facts.adjustedBy),
      deviates: facts.deviates === true,
      rateUnit: rateUnit(facts.rateUnit) ?? rateUnit(terms.rate_unit),
      rateCents: typeof terms.rate_cents === "number" ? terms.rate_cents : null,
      inquiries: inquiries ? { asked: Number(inquiries.asked ?? 0), declined: Number(inquiries.declined ?? 0) } : null,
    },
    questions: (Array.isArray(r.questions) ? (r.questions as Raw[]) : []).map((q) => ({
      id: String(q.id),
      number: Number(q.number),
      viewpointName: String(q.viewpointName ?? ""),
      question: String(q.question ?? ""),
      help: str(q.help),
      scope: q.scope === "person" ? "person" : "role",
      open: q.open === true,
      fact: str(q.fact) as Fact | null,
      options: Array.isArray(q.options) ? (q.options as Raw[]).map((o) => ({ value: String(o.value), label: String(o.label ?? "") })) : [],
      hints: strs(q.hints),
      roleAnswers: Array.isArray(q.roleAnswers)
        ? (q.roleAnswers as Raw[]).map((a) => ({
            roleId: String(a.roleId),
            roleName: String(a.roleName ?? ""),
            value: String(a.value),
            note: str(a.note),
            answeredBy: str(a.answeredBy),
            answeredAt: str(a.answeredAt),
          }))
        : null,
      answer: answerFrom(q.answer),
    })),
  };
}

export async function fetchCompletion(dossierId: string): Promise<CompletionResult> {
  const { data, error } = await client().rpc("dossier_completion", { p_dossier: dossierId });
  if (error) throw error;
  return completionFrom(data);
}

/**
 * Saves and confirms one answer. A deviation or a choice without a note is refused by the database. At question 7,
 * 8 and 9 the fingerprint of the agreement on the screen goes along: another agreement since then is refused (stale).
 */
export async function confirmAnswer(
  dossierId: string,
  questionId: string,
  value: string,
  note: string | null,
  shownFacts: string | null = null,
): Promise<"ok" | "note_required" | "stale" | "failed"> {
  const { error } = await rpc("set_dossier_answer", {
    target_dossier: dossierId,
    target_question: questionId,
    new_value: value,
    new_note: note ?? undefined,
    ...(shownFacts ? { shown_facts: shownFacts } : {}),
  });
  if (!error) return "ok";
  if (/agreement changed/.test(error.message)) return "stale";
  return /needs a note/.test(error.message) ? "note_required" : "failed";
}

// The functions of P.11a are not in the generated types until db:types runs after 0081.
async function rpc(name: string, args: Record<string, unknown>) {
  return client().rpc(name as never, args as never) as unknown as Promise<{ data: unknown; error: { message: string } | null }>;
}

export type ConfirmAllResult = { code: "ok"; count: number } | { code: "stale" | "not_found" | "failed" };

/**
 * Ik heb alles gelezen (P.11a): every answer that still equals the role, 7, 8 and 9 with the facts on the
 * screen. The moment of the role and the fingerprint go back as received, so a change in between is refused.
 */
export async function confirmRoleAnswers(completion: Pick<Completion, "id" | "roleAnsweredAt" | "termsFingerprint">): Promise<ConfirmAllResult> {
  const { data, error } = await rpc("confirm_role_answers", {
    p_dossier: completion.id,
    p_role_answered_at: completion.roleAnsweredAt,
    p_facts: completion.termsFingerprint,
  });
  if (error || !data || typeof data !== "object") return { code: "failed" };
  const r = data as Raw;
  if (r.code === "ok") return { code: "ok", count: Number(r.count ?? 0) };
  return { code: r.code === "stale" ? "stale" : r.code === "not_found" ? "not_found" : "failed" };
}

export type ForRoleResult = "ok" | "ok_without_terms" | "not_found" | "locked" | "not_accepted" | "role_open" | "multi_role" | "stale";

export interface ForRoleRow {
  bookingId: string;
  dossierId: string | null;
  result: ForRoleResult;
  confirmed: number;
}

/** Ook voor de andere van een rol (P.11a): one call for the chosen people, each in his own dossier. */
export async function confirmRoleAnswersForRole(role: OtherRole, bookingIds: string[], fingerprint: string | null): Promise<ForRoleRow[] | null> {
  const { data, error } = await rpc("confirm_role_answers_for_role", {
    p_role: role.roleId,
    p_bookings: bookingIds,
    p_role_answered_at: role.roleAnsweredAt,
    p_facts: fingerprint,
  });
  if (error || !Array.isArray(data)) return null;
  return (data as Raw[]).map((row) => ({
    bookingId: String(row.booking_id),
    dossierId: str(row.dossier_id),
    result: String(row.result) as ForRoleResult,
    confirmed: Number(row.confirmed ?? 0),
  }));
}

/** What a list of results comes to for the planner: confirmed, with 7, 8 and 9 left open, and refused as stale. */
export function forRoleSummary(rows: ForRoleRow[]) {
  return {
    done: rows.filter((r) => r.result === "ok" || r.result === "ok_without_terms").length,
    withoutTerms: rows.filter((r) => r.result === "ok_without_terms").length,
    stale: rows.filter((r) => r.result === "stale").length,
    refused: rows.filter((r) => r.result !== "ok" && r.result !== "ok_without_terms" && r.result !== "stale").length,
  };
}

export async function adoptRoleAnswers(dossierId: string): Promise<boolean> {
  const { data, error } = await client().rpc("adopt_role_answers", { p_dossier: dossierId });
  return !error && data === "ok";
}

export type OpenResult =
  | { code: "ok"; dossierId: string }
  | { code: "role_open"; roleId: string; roleName: string; projectId: string; count: number }
  | { code: "not_found" | "conflict" | "failed" };

/** From Jij: afronden on the tab Mensen to E9. */
export async function openDossier(bookingId: string): Promise<OpenResult> {
  const { data, error } = await client().rpc("open_dossier", { p_booking: bookingId });
  if (error || !data || typeof data !== "object") return { code: "failed" };
  return data as OpenResult;
}

export function evaluateDossier(dossierId: string): Promise<FunctionResult<{ dossierId: string; bookingId: string; projectId: string }>> {
  return callWithSession("evaluate-dossier", { dossierId });
}

/** Which questions still need a confirmation: every one, step 1 and step 2. */
export const isConfirmed = (q: CompletionQuestion) => q.answer?.confirmed === true;

/** Questions where this person's roles answer differently: a choice, a full card, never in the button (P.11a). */
export const rolesDiffer = (q: CompletionQuestion) => q.scope === "role" && (q.roleAnswers?.length ?? 0) > 1 && sharedRoleAnswer(q) === null;

/** What Ik heb alles gelezen confirms: a role answer still as the role gave it, not yet confirmed. */
export const coveredByAllRead = (q: CompletionQuestion) =>
  q.scope === "role" && !rolesDiffer(q) && sharedRoleAnswer(q) !== null && !isConfirmed(q) && (!q.answer || q.answer.source === "role");

/** Who confirmed step 1 last, and when: for the folded step 1. */
export function lastConfirmation(questions: CompletionQuestion[]): { by: string; at: string } | null {
  let last: { by: string; at: string } | null = null;
  for (const q of questions) {
    const at = q.answer?.confirmedAt;
    if (q.answer?.confirmed && at && (!last || at > last.at)) last = { by: q.answer.confirmedBy ?? "", at };
  }
  return last;
}

/** The answer of the role when all roles agree, else null. */
export function sharedRoleAnswer(q: CompletionQuestion): RoleAnswer | null {
  const answers = q.roleAnswers ?? [];
  if (answers.length === 0) return null;
  return answers.every((a) => a.value === answers[0]!.value) ? answers[0]! : null;
}
