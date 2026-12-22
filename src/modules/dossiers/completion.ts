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
  answer: { value: string; note: string | null; source: AnswerSource; confirmed: boolean } | null;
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
  projectName: string;
  personName: string;
  roles: Array<{ id: string; name: string }>;
  hasOutcome: boolean;
  remindedToday: boolean;
  roleChanged: boolean;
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
const strs = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);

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
    projectName: String(r.projectName ?? ""),
    personName: String(r.personName ?? ""),
    roles: Array.isArray(r.roles) ? (r.roles as Array<{ id: string; name: string }>) : [],
    hasOutcome: r.hasOutcome === true,
    remindedToday: r.remindedToday === true,
    roleChanged: r.roleChanged === true,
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
      rateUnit: (str(facts.rateUnit) ?? str(terms.rate_unit)) as Completion["facts"]["rateUnit"],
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
      roleAnswers: Array.isArray(q.roleAnswers) ? (q.roleAnswers as RoleAnswer[]) : null,
      answer: q.answer && typeof q.answer === "object" ? (q.answer as CompletionQuestion["answer"]) : null,
    })),
  };
}

export async function fetchCompletion(dossierId: string): Promise<CompletionResult> {
  const { data, error } = await client().rpc("dossier_completion", { p_dossier: dossierId });
  if (error) throw error;
  return completionFrom(data);
}

/** Saves and confirms one answer. A deviation or a choice without a note is refused by the database. */
export async function confirmAnswer(dossierId: string, questionId: string, value: string, note: string | null): Promise<"ok" | "note_required" | "failed"> {
  const { error } = await client().rpc("set_dossier_answer", {
    target_dossier: dossierId,
    target_question: questionId,
    new_value: value,
    new_note: note ?? undefined,
  });
  if (!error) return "ok";
  return /needs a note/.test(error.message) ? "note_required" : "failed";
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

/** The answer of the role when all roles agree, else null. */
export function sharedRoleAnswer(q: CompletionQuestion): RoleAnswer | null {
  const answers = q.roleAnswers ?? [];
  if (answers.length === 0) return null;
  return answers.every((a) => a.value === answers[0]!.value) ? answers[0]! : null;
}
