// The inquiry, at both sides (E13, E14, E15, F7, F8, D4, DATABASE 5.10, ARCHITECTUUR 3.76). Read through
// inquiry_overview, inquiry_draft_context, inquiry_draft and inquiry_detail at the company, my_inquiries and
// my_inquiry at the zzp'er (0055_inquiries.sql). A concept is saved through save_inquiry_draft; every other
// step goes through a function: send-inquiry, assign-inquiry, close-inquiry, remind-inquiry,
// respond-to-inquiry and, for the link, get-inquiry-by-token. The browser writes no state itself.
import { callWithSession } from "~/core/auth/session";
import type { FunctionResult } from "~/core/data/callFunction";
import { getSupabase } from "~/core/data/supabase";
import { addDays, today } from "~/core/i18n/format";
import { checkTerms, completeTerms, fromRow, toRow, type TermsRow } from "~/core/patterns/terms/termsSchema";
import type { TermsValues } from "~/core/patterns/types";
import type { InquiryState } from "~/core/status/enums";

function client() {
  const c = getSupabase();
  if (!c) throw new Error("Supabase is not configured");
  return c;
}

/** The functions of 0055 are not in the generated types until the migration is on the project. */
async function rpc<T>(name: string, args: Record<string, unknown>): Promise<T> {
  const { data, error } = await client().rpc(name as never, args as never);
  if (error) throw error;
  return data as T;
}

export type Answer = "yes" | "partly" | "no";
export type Outcome = "assigned" | "not_this_time";

export interface Item {
  id: string;
  projectId: string;
  projectName: string;
  roleId: string;
  roleName: string;
  startsOn: string;
  endsOn: string;
  places: number;
  countryCode: string;
  place: string | null;
  projectStartsOn: string;
}

export interface Response {
  id: string;
  itemId: string;
  recipientId: string;
  answer: Answer;
  days: string[] | null;
  note: string | null;
  respondedAt: string;
  changedAt: string | null;
  validUntil: string | null;
  outcome: Outcome | null;
  decidedAt: string | null;
  agreementId: string | null;
  agreementName: string | null;
  proposedTerms: TermsValues | null;
  termsNote: string | null;
  bookingId: string | null;
  bookingState: string | null;
}

function responseFrom(raw: Record<string, unknown> | null): Response | null {
  if (!raw) return null;
  const r = raw as unknown as Response & { proposedTerms: TermsRow | null };
  return { ...r, proposedTerms: r.proposedTerms ? fromRow(r.proposedTerms as TermsRow) : null };
}

// ------------------------------------------------------------------ E13
export interface InquiryRow {
  id: string;
  title: string | null;
  state: InquiryState;
  createdAt: string;
  sentAt: string | null;
  closedAt: string | null;
  feedbackBy: string;
  lines: number;
  people: number;
  answered: number;
  places: number;
  assigned: number;
  toAssign: number;
  from: string | null;
  to: string | null;
}

export async function fetchInquiries(orgId: string): Promise<InquiryRow[]> {
  return (await rpc<InquiryRow[] | null>("inquiry_overview", { p_org: orgId })) ?? [];
}

export type CompanyTab = "draft" | "running" | "closed";

export function companyTab(row: Pick<InquiryRow, "state">): CompanyTab {
  return row.state === "draft" ? "draft" : row.state === "sent" ? "running" : "closed";
}

/** Past the date and not everything assigned: the yeses no longer hold, so it goes on top (E13 5). */
export function lapsedOpen(row: InquiryRow, now: Date = new Date()): boolean {
  return row.state === "sent" && row.feedbackBy < today(now) && row.assigned < row.places;
}

// ------------------------------------------------------------------ E14
export interface ContextRole {
  id: string;
  name: string;
  startsOn: string;
  endsOn: string;
  needed: number;
  hired: number;
  countryCode: string;
}

export interface ContextProject {
  id: string;
  name: string;
  startsOn: string;
  endsOn: string;
  roles: ContextRole[];
}

export interface ContextPerson {
  connectionId: string;
  profileId: string;
  name: string;
  orgName: string | null;
  hasAgreement: boolean;
  groups: string[];
  projects: string[];
}

export interface DraftContext {
  feedbackDays: number;
  projects: ContextProject[];
  people: ContextPerson[];
  groups: Array<{ id: string; name: string }>;
}

export async function fetchDraftContext(orgId: string): Promise<DraftContext | null> {
  return rpc<DraftContext | null>("inquiry_draft_context", { p_org: orgId });
}

export interface Line {
  key: string;
  projectId: string;
  roleId: string;
  startsOn: string | null;
  endsOn: string | null;
  places: number | null;
}

export interface DraftForm {
  title: string;
  message: string;
  feedbackBy: string | null;
  lines: Line[];
  connections: string[];
}

export interface SavedDraft {
  id: string;
  title: string | null;
  message: string | null;
  feedbackBy: string;
  items: Array<{ roleId: string; projectId: string; startsOn: string; endsOn: string; places: number }>;
  connections: string[];
}

export async function fetchDraft(inquiryId: string): Promise<SavedDraft | null> {
  return rpc<SavedDraft | null>("inquiry_draft", { p_inquiry: inquiryId });
}

let lineCount = 0;
export const newLineKey = () => `line-${++lineCount}`;

export function formFromDraft(draft: SavedDraft): DraftForm {
  return {
    title: draft.title ?? "",
    message: draft.message ?? "",
    feedbackBy: draft.feedbackBy,
    lines: draft.items.map((it) => ({ key: newLineKey(), ...it })),
    connections: draft.connections,
  };
}

export function emptyDraft(feedbackDays: number, now: Date = new Date()): DraftForm {
  return { title: "", message: "", feedbackBy: addDays(today(now), feedbackDays), lines: [], connections: [] };
}

export type DraftField = "title" | "message" | "deadline" | "items" | "who";

/** What is wrong before sending, the same checks as save_inquiry_draft and send_inquiry_as (E14 5). */
export function checkDraft(form: DraftForm, context: DraftContext, now: Date = new Date()): DraftField[] {
  const errors: DraftField[] = [];
  if (!form.title.trim()) errors.push("title");
  if (form.message.length > 2000) errors.push("message");
  if (!form.feedbackBy || form.feedbackBy < today(now)) errors.push("deadline");
  const roles = new Map(context.projects.flatMap((p) => p.roles.map((r) => [r.id, r] as const)));
  const goodLine = (l: Line) => {
    const role = roles.get(l.roleId);
    return !!role && !!l.startsOn && !!l.endsOn && l.startsOn <= l.endsOn && l.startsOn >= role.startsOn && l.endsOn <= role.endsOn && (l.places ?? 0) >= 1;
  };
  if (form.lines.length === 0 || !form.lines.every(goodLine)) errors.push("items");
  if (reachedPeople(form, context).length === 0) errors.push("who");
  return errors;
}

/** The people that keep at least one line: who already stands on a project does not get its lines (E14 5). */
export function reachedPeople(form: DraftForm, context: DraftContext): ContextPerson[] {
  const projects = new Set(form.lines.map((l) => l.projectId));
  return context.people.filter((p) => form.connections.includes(p.connectionId) && [...projects].some((id) => !p.projects.includes(id)));
}

export interface SaveResult {
  code: string;
  field: DraftField | null;
  inquiryId: string | null;
}

export async function saveDraft(orgId: string, inquiryId: string | null, form: DraftForm): Promise<SaveResult> {
  const rows = await rpc<Array<{ code: string; field: DraftField | null; inquiry_id: string | null }>>("save_inquiry_draft", {
    p_org: orgId,
    p_inquiry: inquiryId,
    p_title: form.title.trim() || null,
    p_message: form.message.trim() || null,
    p_feedback_by: form.feedbackBy,
    p_items: form.lines.map((l) => ({ roleId: l.roleId, startsOn: l.startsOn, endsOn: l.endsOn, places: l.places ?? 1 })),
    p_connections: form.connections,
    p_groups: [],
  });
  const row = rows[0] ?? { code: "unavailable", field: null, inquiry_id: null };
  return { code: row.code, field: row.field, inquiryId: row.inquiry_id };
}

export function sendInquiry(inquiryId: string): Promise<FunctionResult<{ inquiryId: string; sent: number; mailed: number }>> {
  return callWithSession("send-inquiry", { inquiryId });
}

// ------------------------------------------------------------------ E15
export interface DetailItem extends Item {
  assigned: number;
}

export interface Recipient {
  id: string;
  connectionId: string;
  name: string;
  orgName: string | null;
  viewedAt: string | null;
  respondedAt: string | null;
  remindedAt: string | null;
  skipped: string[];
  hasAgreement: boolean;
}

export interface Detail {
  id: string;
  title: string | null;
  message: string | null;
  state: InquiryState;
  sentAt: string | null;
  closedAt: string | null;
  feedbackBy: string;
  createdBy: string | null;
  items: DetailItem[];
  recipients: Recipient[];
  responses: Response[];
}

export async function fetchDetail(inquiryId: string): Promise<Detail | null> {
  const raw = await rpc<(Omit<Detail, "responses"> & { responses: Array<Record<string, unknown>> }) | null>("inquiry_detail", { p_inquiry: inquiryId });
  return raw ? { ...raw, responses: raw.responses.map((r) => responseFrom(r)!) } : null;
}

/** Two lines of this inquiry whose days overlap, where this person said yes on both (E15 5). */
export function overlaps(a: Pick<Item, "startsOn" | "endsOn">, b: Pick<Item, "startsOn" | "endsOn">): boolean {
  return a.startsOn <= b.endsOn && b.startsOn <= a.endsOn;
}

export type AssignResult = { result: "accepted" | "invited" | "draft" | "not_this_time"; bookingIds: string[]; projectId: string | null };

export function assign(responseId: string, action: "assign" | "not_this_time"): Promise<FunctionResult<AssignResult>> {
  return callWithSession("assign-inquiry", { responseId, action });
}

export function closeInquiry(inquiryId: string, action: "close" | "cancel"): Promise<FunctionResult<{ state: string; mailed: number }>> {
  return callWithSession("close-inquiry", { inquiryId, action });
}

export function remindInquiry(inquiryId: string): Promise<FunctionResult<{ reminded: number; mailed: number }>> {
  return callWithSession("remind-inquiry", { inquiryId });
}

// ------------------------------------------------------------------ F7
export interface MyInquiryRow {
  id: string;
  title: string | null;
  state: InquiryState;
  orgName: string;
  sentAt: string;
  feedbackBy: string;
  lines: number;
  projects: number;
  from: string | null;
  to: string | null;
  answered: number;
  assigned: number;
  notThisTime: number;
  open: number;
  holdUntil: string | null;
}

export async function fetchMyInquiries(orgId: string): Promise<MyInquiryRow[]> {
  return (await rpc<MyInquiryRow[] | null>("my_inquiries", { p_org: orgId })) ?? [];
}

export type WorkerTab = "open" | "answered" | "done";
export type WorkerStand = "waiting" | "partly" | "waitingOrg" | "assigned" | "notThisTime" | "closed";

export function workerStand(row: MyInquiryRow): WorkerStand {
  if (row.assigned > 0) return "assigned";
  if (row.state !== "sent") return "closed";
  if (row.answered === 0) return "waiting";
  if (row.answered < row.lines) return "partly";
  if (row.open === 0 && row.notThisTime > 0) return "notThisTime";
  return "waitingOrg";
}

export function workerTab(row: MyInquiryRow): WorkerTab {
  if (row.state !== "sent") return "done";
  if (row.answered < row.lines) return "open";
  // Every line answered: done once the company decided on each, else it waits on the company.
  return row.open === 0 ? "done" : "answered";
}

// ------------------------------------------------------------------ F8 and D4
export interface Agreement {
  id: string;
  name: string;
  from: string;
}

export interface MyItem extends Item {
  agreements: Agreement[];
  response: Response | null;
  /** Only in the app (F8): what clashes in his own diary. Never in the answer. */
  agenda?: { jobs: string[]; block: boolean; holds: string[] };
}

export interface MyInquiry {
  id: string;
  title: string | null;
  message: string | null;
  state: InquiryState;
  sentAt: string;
  closedAt: string | null;
  feedbackBy: string;
  orgName: string;
  senderName: string | null;
  holdDays: number;
  holdUntil: string | null;
  items: MyItem[];
}

type RawMyInquiry = Omit<MyInquiry, "items"> & { items: Array<Omit<MyItem, "response"> & { response: Record<string, unknown> | null }> };

export function myInquiryFrom(raw: RawMyInquiry): MyInquiry {
  return { ...raw, items: raw.items.map((it) => ({ ...it, response: responseFrom(it.response) })) };
}

export async function fetchMyInquiry(inquiryId: string): Promise<MyInquiry | null> {
  const raw = await rpc<RawMyInquiry | null>("my_inquiry", { p_inquiry: inquiryId });
  return raw ? myInquiryFrom(raw) : null;
}

export type InquiryLink =
  | { state: "open"; status: "ok" | "mine" | "wrong_account"; email: string; inquiryId: string | null; inquiry: MyInquiry }
  | { state: "expired" | "revoked"; inquiryId: string | null; orgName: string | null }
  | { state: "blocked" | "invalid" };

export async function viewInquiry(token: string): Promise<FunctionResult<InquiryLink>> {
  const result = await callWithSession<InquiryLink & { inquiry?: RawMyInquiry }>("get-inquiry-by-token", { token });
  if (!result.ok || result.data.state !== "open") return result as FunctionResult<InquiryLink>;
  return { ok: true, data: { ...result.data, inquiry: myInquiryFrom(result.data.inquiry as unknown as RawMyInquiry) } };
}

export interface Reply {
  itemId: string;
  answer: Answer | null;
  days: string[];
  note: string;
  agreementId: string | null;
  /** Other terms for this project, or his own terms without an agreement. Null when not given. */
  terms: TermsValues | null;
  termsNote: string;
}

export function replyFrom(item: MyItem): Reply {
  const r = item.response;
  return {
    itemId: item.id,
    answer: r?.answer ?? null,
    days: r?.days ?? [],
    note: r?.note ?? "",
    agreementId: r?.agreementId ?? (item.agreements.length === 1 ? item.agreements[0]!.id : null),
    terms: r?.proposedTerms ?? null,
    termsNote: r?.termsNote ?? "",
  };
}

/** The lines that can still be answered: no outcome yet, and the inquiry still runs (D4 4). */
export function canAnswer(inquiry: MyInquiry, item: MyItem): boolean {
  return inquiry.state === "sent" && !item.response?.outcome;
}

export type ReplyError = "days" | "agreement" | "terms";

/** What is wrong before sending. An empty line is no answer yet, not a no (D4 5). */
export function checkReplies(inquiry: MyInquiry, replies: Reply[]): Map<string, ReplyError> {
  const errors = new Map<string, ReplyError>();
  for (const reply of replies) {
    const item = inquiry.items.find((it) => it.id === reply.itemId);
    if (!item || !reply.answer || !canAnswer(inquiry, item)) continue;
    if (reply.answer === "partly" && reply.days.length === 0) errors.set(reply.itemId, "days");
    else if (reply.answer !== "no" && reply.terms && Object.keys(checkTerms(reply.terms, "job")).length > 0) errors.set(reply.itemId, "terms");
    else if (reply.answer !== "no" && item.agreements.length > 1 && !reply.agreementId && !reply.terms) errors.set(reply.itemId, "agreement");
  }
  return errors;
}

export function respond(inquiryId: string, replies: Reply[], inquiry: MyInquiry): Promise<FunctionResult<{ validUntil: string | null }>> {
  const answers = replies
    .filter((r) => r.answer && canAnswer(inquiry, inquiry.items.find((it) => it.id === r.itemId)!))
    .map((r) => ({
      itemId: r.itemId,
      answer: r.answer,
      ...(r.answer === "partly" ? { days: [...r.days].sort() } : {}),
      ...(r.note.trim() ? { note: r.note.trim() } : {}),
      ...(r.answer !== "no" && r.agreementId && !r.terms ? { agreementId: r.agreementId } : {}),
      ...(r.answer !== "no" && r.terms ? { terms: toRow(completeTerms(r.terms)) } : {}),
      ...(r.answer !== "no" && r.terms && r.termsNote.trim() ? { termsNote: r.termsNote.trim() } : {}),
    }));
  return callWithSession("respond-to-inquiry", { inquiryId, answers });
}

/** The days the chosen rows ask, each once and in order (E14 3). Rows without both dates add nothing. */
export function askedDays(lines: Line[]): string[] {
  const days = new Set<string>();
  for (const line of lines) {
    if (!line.startsOn || !line.endsOn || line.endsOn < line.startsOn) continue;
    for (let day = line.startsOn; day <= line.endsOn; day = addDays(day, 1)) days.add(day);
  }
  return [...days].sort();
}

/**
 * Per person, for the asked days only, whether he can be asked (connection_availability, 0062; ARCHITECTUUR
 * 3.82). Never why. More than a year between the first and the last day gives nothing.
 */
export async function fetchPeopleAvailability(connectionIds: string[], days: string[]): Promise<Map<string, Array<{ day: string; isAvailable: boolean }>>> {
  const result = new Map<string, Array<{ day: string; isAvailable: boolean }>>();
  if (connectionIds.length === 0 || days.length === 0) return result;
  const asked = new Set(days);
  const { data, error } = await client().rpc("connection_availability", { p_connections: connectionIds, from_day: days[0]!, to_day: days[days.length - 1]! });
  if (error) throw error;
  for (const row of data ?? []) {
    if (!asked.has(row.day)) continue;
    const list = result.get(row.connection_id) ?? [];
    list.push({ day: row.day, isAvailable: row.is_available });
    result.set(row.connection_id, list);
  }
  return result;
}
