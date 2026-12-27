// Het dossier (E8, step 2.10, ARCHITECTUUR 3.71): read through dossier_view, for who manages the job and for
// the zzp'er once it is locked. Notes and clauses, a decision at Twijfel and withdrawing go through functions.
import { callWithSession } from "~/core/auth/session";
import type { FunctionResult } from "~/core/data/callFunction";
import { getSupabase } from "~/core/data/supabase";
import { fromRow, type TermsRow } from "~/core/patterns/terms/termsSchema";
import type { SourceRef, TermsValues, ViewpointDirection } from "~/core/patterns/types";
import type { DossierOutcome, DossierState } from "~/core/status/enums";
import { type Fact, type IntakeSummary, type TermsFacts, termsFactsFrom } from "~/modules/dossiers/completion";

function client() {
  const c = getSupabase();
  if (!c) throw new Error("Supabase is not configured");
  return c;
}

export type DossierViewer = "manager" | "project_lead" | "worker";
export type Decision = "proceed" | "adjust" | "switch_to_payroll" | "switch_to_agency" | "employ" | "contract_directly" | "cancelled";

export interface DossierAnswer {
  number: number;
  question: string;
  answer: string;
  note: string | null;
  source: "role" | "deviation" | "chosen" | "person";
  roleName: string | null;
  roleValues: Array<{ roleName: string; label: string }>;
  /** How it was confirmed (P.11a); null in a dossier from before. */
  confirmedHow: "single" | "all_person" | "all_role" | null;
  confirmedBy: string | null;
  confirmedAt: string | null;
  /** At question 7, 8 and 9: which fact it shows, and the agreement that was on the screen. */
  fact: Fact | null;
  factsSeen: TermsFacts | null;
}

export interface DossierViewpoint extends ViewpointDirection {
  note: string | null;
  includeClause: boolean;
  /** The proposed or saved clause; null when Kordis proposes none. Only at a viewpoint towards employment. */
  clause: string | null;
  questions: DossierAnswer[];
}

export interface Dossier {
  id: string;
  state: DossierState;
  viewer: DossierViewer;
  bookingId: string;
  bookingState: string;
  projectId: string;
  /** In a chain (P.23): the job above, of whoever took this person along. Back there, not to the project. */
  parentBookingId: string | null;
  projectName: string;
  personName: string;
  orgName: string;
  startsOn: string;
  endsOn: string;
  isChain: boolean;
  roles: string[];
  outcome: DossierOutcome | null;
  confirmedBy: string | null;
  confirmedAt: string | null;
  lockedBy: string | null;
  lockedAt: string | null;
  withdrawnBy: string | null;
  withdrawnAt: string | null;
  withdrawnReason: string | null;
  newDossierId: string | null;
  proceeded: boolean;
  source: SourceRef;
  terms: { values: TermsValues | null; agreementName: string | null; agreementSignedAt: string | null };
  decisions: Array<{ decision: Decision; rationale: string; by: string; at: string }>;
  viewpoints: DossierViewpoint[];
  viewerName: string;
  snapshotHash: string | null;
  /** Certificates and intake as they were at locking (E8 3.8); null before. */
  facts: DossierFacts | null;
  documents: DossierDocument[];
}

export interface DossierFacts {
  requirements: Array<{ roleName: string; certificates: string[] }>;
  certificates: Array<{ name: string; validUntil: string | null; validThroughJob: boolean }>;
  intake: IntakeSummary | null;
  foreign: boolean;
}

export interface DossierDocument {
  id: string;
  title: string;
  state: "draft" | "awaiting_signature" | "signed" | "withdrawn";
  filePath: string;
  signers: Array<{ name: string; signedAt: string | null }>;
}

type Raw = Record<string, unknown>;
const str = (v: unknown) => (typeof v === "string" ? v : null);
const strs = (v: unknown) => (Array.isArray(v) ? v.map(String) : []);

export function dossierFrom(raw: unknown): Dossier | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Raw;
  const source = (r.source ?? {}) as Raw;
  const terms = (r.terms ?? {}) as Raw;
  const values = terms.values && typeof terms.values === "object" ? fromRow(terms.values as TermsRow) : null;
  return {
    id: String(r.id),
    state: r.state as DossierState,
    viewer: r.viewer as DossierViewer,
    bookingId: String(r.bookingId),
    bookingState: String(r.bookingState),
    projectId: String(r.projectId),
    parentBookingId: typeof r.parentBookingId === "string" ? r.parentBookingId : null,
    projectName: String(r.projectName ?? ""),
    personName: String(r.personName ?? ""),
    orgName: String(r.orgName ?? ""),
    startsOn: String(r.startsOn),
    endsOn: String(r.endsOn),
    isChain: r.isChain === true,
    roles: Array.isArray(r.roles) ? (r.roles as string[]) : [],
    outcome: (str(r.outcome) as DossierOutcome | null) ?? null,
    confirmedBy: str(r.confirmedBy),
    confirmedAt: str(r.confirmedAt),
    lockedBy: str(r.lockedBy),
    lockedAt: str(r.lockedAt),
    withdrawnBy: str(r.withdrawnBy),
    withdrawnAt: str(r.withdrawnAt),
    withdrawnReason: str(r.withdrawnReason),
    newDossierId: str(r.newDossierId),
    proceeded: r.proceeded === true,
    viewerName: String(r.viewerName ?? ""),
    snapshotHash: str(r.snapshotHash),
    facts: factsFrom(r.facts),
    documents: Array.isArray(r.documents) ? (r.documents as DossierDocument[]) : [],
    source: {
      note: String(source.note ?? ""),
      version: String(source.version ?? ""),
      lastCheckedAt: String(source.lastCheckedAt ?? "").slice(0, 10),
      url: str(source.url),
    },
    terms: { values, agreementName: str(terms.agreementName), agreementSignedAt: str(terms.agreementSignedAt) },
    decisions: Array.isArray(r.decisions) ? (r.decisions as Dossier["decisions"]) : [],
    viewpoints: (Array.isArray(r.viewpoints) ? (r.viewpoints as Raw[]) : []).map((v) => ({
      key: String(v.key),
      name: String(v.name ?? ""),
      direction: v.direction as ViewpointDirection["direction"],
      note: str(v.note),
      includeClause: v.includeClause === true,
      clause: str(v.clause),
      questions: (Array.isArray(v.questions) ? (v.questions as Raw[]) : []).map((q) => ({
        number: Number(q.number),
        question: String(q.question ?? ""),
        answer: String(q.answer ?? ""),
        note: str(q.note),
        source: q.source as DossierAnswer["source"],
        roleName: str(q.roleName),
        roleValues: Array.isArray(q.roleValues) ? (q.roleValues as DossierAnswer["roleValues"]) : [],
        confirmedHow: q.confirmedHow === "single" || q.confirmedHow === "all_person" || q.confirmedHow === "all_role" ? q.confirmedHow : null,
        confirmedBy: str(q.confirmedBy),
        confirmedAt: str(q.confirmedAt),
        fact: (str(q.fact) as Fact | null) ?? null,
        factsSeen: q.factsSeen && typeof q.factsSeen === "object" ? termsFactsFrom(q.factsSeen) : null,
      })),
    })),
  };
}

function factsFrom(raw: unknown): DossierFacts | null {
  if (!raw || typeof raw !== "object") return null;
  const f = raw as Raw;
  const intake = f.intake && typeof f.intake === "object" ? (f.intake as Raw) : null;
  return {
    requirements: Array.isArray(f.requirements) ? (f.requirements as DossierFacts["requirements"]) : [],
    certificates: Array.isArray(f.certificates) ? (f.certificates as DossierFacts["certificates"]) : [],
    intake:
      intake && typeof intake.filledAt === "string"
        ? { filledOn: intake.filledAt.slice(0, 10), clients: strs(intake.clients), share: strs(intake.share), acquisition: strs(intake.acquisition), declines: strs(intake.declines) }
        : null,
    foreign: f.foreign === true,
  };
}

export async function fetchDossier(id: string): Promise<Dossier | null> {
  const { data, error } = await client().rpc("dossier_view", { p_dossier: id });
  if (error) throw error;
  return dossierFrom(data);
}

export async function saveViewpointNote(dossierId: string, viewpoint: string, note: string, include: boolean, clause: string | null): Promise<string> {
  const { data, error } = await client().rpc("set_viewpoint_note", {
    p_dossier: dossierId,
    p_viewpoint: viewpoint,
    p_note: note,
    p_include: include,
    p_clause: clause ?? "",
  });
  return error ? "failed" : String(data);
}

export async function recordDecision(dossierId: string, decision: Decision, rationale: string): Promise<string> {
  const { data, error } = await client().rpc("record_dossier_decision", { p_dossier: dossierId, p_decision: decision, p_rationale: rationale });
  return error ? "failed" : String(data);
}

export function withdrawDossier(dossierId: string, reason: string): Promise<FunctionResult<{ dossierId: string; bookingId: string; projectId: string }>> {
  return callWithSession("withdraw-dossier", { dossierId, reason });
}

/** Vastleggen en bevestiging versturen (lock-dossier). A second call goes on when the confirmation is not ready. */
export function lockDossier(dossierId: string): Promise<FunctionResult<{ dossierId: string; bookingId: string; projectId: string; documentId: string; mailed: boolean }>> {
  return callWithSession("lock-dossier", { dossierId });
}

/** De bundel als pdf (export-dossier, 2.16): a link of five minutes to the file, and the name to save it under. */
export function exportDossier(dossierId: string): Promise<FunctionResult<{ url: string; fileName: string }>> {
  return callWithSession("export-dossier", { dossierId });
}

/** Opens a document of the dossier in a new tab, through a link that is valid for a minute. */
export async function openDocument(path: string): Promise<void> {
  const opened = window.open("", "_blank");
  const { data, error } = await client().storage.from("documents").createSignedUrl(path, 60);
  if (error || !data) {
    opened?.close();
    throw error ?? new Error("no link");
  }
  if (opened) opened.location.href = data.signedUrl;
  else window.location.assign(data.signedUrl);
}

/** Afzien annuleert de klus (E8 4): through cancel-booking, with the rationale as the reason. */
export function cancelBookingAfterDecision(bookingId: string, reason: string): Promise<FunctionResult<unknown>> {
  return callWithSession("cancel-booking", { bookingId, reason });
}

/** The ways out at Twijfel, all the same size; rechtstreeks contracteren only in a chain (DOSSIER 4.6). */
export function waysOut(isChain: boolean): Decision[] {
  const ways: Decision[] = ["adjust", "switch_to_agency", "switch_to_payroll", "employ", "cancelled"];
  return isChain ? [...ways, "contract_directly"] : ways;
}

/** Opdrachtbevestiging intrekken (E8 4): only while it waits; open requests and links lapse. */
export function withdrawConfirmation(documentId: string): Promise<FunctionResult<unknown>> {
  return callWithSession("withdraw-agreement", { documentId });
}
