// The inquiry, at both sides (E13, E14, E15, F7, F8, D4, DATABASE 5.10, ARCHITECTUUR 3.76). Read through
// inquiry_overview, inquiry_draft_context, inquiry_draft and inquiry_detail at the company, my_inquiries and
// my_inquiry at the zzp'er (0055_inquiries.sql). A concept is saved through save_inquiry_draft; every other
// step goes through a function: send-inquiry, assign-inquiry, close-inquiry, remind-inquiry,
// respond-to-inquiry and, for the link, get-inquiry-by-token. The browser writes no state itself. The inquiry per
// shift (P.11, 0080) is at the end: inquiry_shift_context, save_shift_inquiry_draft, project_inquiries,
// project_inquiry_answers and inquiry_projects, and assign-inquiry per person and project.
import { callWithSession } from "~/core/auth/session";
import type { FunctionResult } from "~/core/data/callFunction";
import { getSupabase } from "~/core/data/supabase";
import { addDays, today } from "~/core/i18n/format";
import { shiftMoment } from "~/core/patterns/planning/ShiftLine";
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

/** A line as both sides read it. On a shift line (P.11) the shift and its times; null on a day line or a period. */
export interface ItemBase {
  id: string;
  projectId: string;
  projectName: string;
  roleId: string;
  roleName: string;
  startsOn: string;
  endsOn: string;
  countryCode: string;
  place: string | null;
  projectStartsOn: string;
  shiftId?: string | null;
  shiftName?: string | null;
  startsAt?: string | null;
  endsAt?: string | null;
}

/** A line as the company reads it (inquiry_item_view): with how many it asks. */
export interface Item extends ItemBase {
  places: number;
  /** Only on a shift line: as places. */
  slotCount?: number | null;
  /** A shift removed after sending: the line can no longer be assigned (P.11). */
  removedAt?: string | null;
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
  /** A yes on other times in an inquiry of a project (U.5): his own start and end. */
  startsAt?: string | null;
  endsAt?: string | null;
  /** Lapsed because the company changed the shift after he answered (0105): he can answer again. */
  shiftChanged?: boolean;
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
  /** An inquiry of a project (J16): its row opens Uitvragen of that project. */
  projectId: string | null;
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
  /** P.11: a concept made in Inhuur, with shift and day lines. */
  perShift?: boolean;
  items: Array<{
    roleId: string;
    projectId: string;
    startsOn: string;
    endsOn: string;
    places: number;
    shiftId?: string | null;
    slotCount?: number | null;
    day?: string | null;
  }>;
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
    lines: draft.items.map((it) => ({ key: newLineKey(), projectId: it.projectId, roleId: it.roleId, startsOn: it.startsOn, endsOn: it.endsOn, places: it.places })),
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
  /** An inquiry of a project (J16, 0105): its project and how his answers stand. */
  projectId?: string | null;
  projectName?: string | null;
  place?: string | null;
  yes?: number;
  no?: number;
  lapsed?: number;
  changed?: number;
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
  /** Its terms, as the database gives them (0105). */
  terms?: TermsRow | null;
}

/** His view of a line: never how many are needed (D4 10). */
export interface MyItem extends ItemBase {
  agreements: Agreement[];
  response: Response | null;
  /**
   * Only in the app (F8): what clashes in his own diary. Never in the answer. A shift line is checked by its
   * times; own is the name of a calendar of his that is busy then (answer.agenda.own).
   */
  agenda?: { jobs: string[]; block: boolean; holds: string[]; own?: string | null };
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
  /** Asked per shift or per day from Inhuur (P.11): one agreement per project, no Kan ik deels. */
  perShift?: boolean;
  /** An inquiry of a project (J16): answered per shift with Ja, Nee or other times (U.5). */
  projectId?: string | null;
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

// ================================================================== P.11 the inquiry per shift
// A project with shifts asks from Inhuur (J2): E14 and E15 become panels there (0080_inquiry_shifts.sql). A line
// is a shift line (a shift, a role and how many) or a day line (a day of the project and a role). The agreement,
// a proposal and the remark go once per project (D4 10, DATABASE 15.9); a line is Kan ik or Kan ik niet. A
// project without shifts keeps the inquiry of periods above. An inquiry is never both (inquiries.per_shift).

/** What one role needs on one shift, as the panel shows it (inquiry.new.what.need.shifts). */
export interface ShiftNeed {
  roleId: string;
  roleName: string;
  needed: number;
  filled: number;
  /** Not held by anyone yet: an invited person holds a place. At most this many can be asked. */
  open: number;
  /** Asked in a sent inquiry and not yet assigned (status.slot.inquired). */
  inquired: number;
}

export interface ContextShift {
  id: string;
  name: string;
  startsAt: string;
  endsAt: string;
  needs: ShiftNeed[];
}

/** Every day of the project, also a day without shifts: it can be asked as a day line. */
export interface ContextDay {
  day: string;
  shifts: ContextShift[];
}

export interface ShiftProject {
  id: string;
  name: string;
  startsOn: string;
  endsOn: string;
  roles: Array<{ id: string; name: string }>;
  days: ContextDay[];
}

export interface ShiftPerson {
  connectionId: string;
  profileId: string;
  name: string;
  orgName: string | null;
  /** Null for a project lead: he reads no standing agreements (E00). */
  hasAgreement: boolean | null;
  groups: string[];
  /** The projects where he already has a sent or accepted job: he gets none of their lines (E14 5). */
  projects: string[];
}

export interface ShiftContext {
  orgId: string;
  feedbackDays: number;
  canHire: boolean;
  project: ShiftProject;
  /** The other projects with shifts he may hire for (inquiry.new.other); a project lead only his own. */
  others: ShiftProject[];
  people: ShiftPerson[];
  groups: Array<{ id: string; name: string }>;
}

/** Null when the project is archived or he may not plan it. */
export async function fetchShiftContext(projectId: string): Promise<ShiftContext | null> {
  return rpc<ShiftContext | null>("inquiry_shift_context", { p_project: projectId });
}

/** A line of the panel: on a shift (shiftId) or on a day without a shift (shiftId null). */
export interface AskLine {
  key: string;
  projectId: string;
  roleId: string;
  shiftId: string | null;
  day: string;
  count: number;
}

export interface ShiftDraftForm {
  title: string;
  message: string;
  feedbackBy: string | null;
  lines: AskLine[];
  connections: string[];
}

export function contextProjects(context: Pick<ShiftContext, "project" | "others">): ShiftProject[] {
  return [context.project, ...context.others];
}

/** The shift of a line with its project and day, from what the panel offers. */
export function findShift(context: Pick<ShiftContext, "project" | "others">, shiftId: string): { project: ShiftProject; day: string; shift: ContextShift } | null {
  for (const project of contextProjects(context)) {
    for (const day of project.days) {
      const shift = day.shifts.find((s) => s.id === shiftId);
      if (shift) return { project, day: day.day, shift };
    }
  }
  return null;
}

export function lineNeed(context: Pick<ShiftContext, "project" | "others">, line: Pick<AskLine, "shiftId" | "roleId">): ShiftNeed | null {
  if (!line.shiftId) return null;
  return findShift(context, line.shiftId)?.shift.needs.find((n) => n.roleId === line.roleId) ?? null;
}

const lineIdentity = (l: Pick<AskLine, "projectId" | "roleId" | "shiftId" | "day">) => `${l.projectId}|${l.roleId}|${l.shiftId ?? ""}|${l.day}`;

/** The order of the panel: per project as offered, then per day, a day line before the shifts of that day. */
function sortLines(context: Pick<ShiftContext, "project" | "others">, lines: AskLine[]): AskLine[] {
  const order = new Map(contextProjects(context).map((p, n) => [p.id, n] as const));
  const startOf = (l: AskLine) => (l.shiftId ? findShift(context, l.shiftId)?.shift.startsAt ?? "" : "");
  return [...lines].sort((a, b) =>
    (order.get(a.projectId) ?? 99) - (order.get(b.projectId) ?? 99) || a.day.localeCompare(b.day) || startOf(a).localeCompare(startOf(b)) || a.roleId.localeCompare(b.roleId));
}

/**
 * Joins lines: the same shift or day in the same role becomes one line with the counts added up, at most what
 * is open on a shift. So the places picked in Inhuur (one per place) become "2 × Rigger op opbouw".
 */
export function joinLines(context: Pick<ShiftContext, "project" | "others">, existing: AskLine[], more: Array<Omit<AskLine, "key"> & { key?: string }>): AskLine[] {
  const joined = new Map(existing.map((l) => [lineIdentity(l), { ...l }] as const));
  for (const line of more) {
    const id = lineIdentity(line);
    const had = joined.get(id);
    const count = (had?.count ?? 0) + line.count;
    const open = lineNeed(context, line)?.open;
    joined.set(id, { ...(had ?? { ...line, key: line.key ?? newLineKey() }), count: open === undefined ? count : Math.min(count, open) });
  }
  return sortLines(context, [...joined.values()]);
}

/** The places picked in Inhuur (one place is one shift and one role) as lines (inquiry.new.fromTeam). */
export function linesFromSlots(context: Pick<ShiftContext, "project" | "others">, slots: Array<{ shiftId: string; roleId: string }>): AskLine[] {
  const more = slots.flatMap((slot) => {
    const found = findShift(context, slot.shiftId);
    return found ? [{ projectId: found.project.id, roleId: slot.roleId, shiftId: slot.shiftId, day: found.day, count: 1 }] : [];
  });
  return joinLines(context, [], more);
}

export function emptyShiftDraft(feedbackDays: number, lines: AskLine[] = [], now: Date = new Date()): ShiftDraftForm {
  return { title: "", message: "", feedbackBy: addDays(today(now), feedbackDays), lines, connections: [] };
}

export function shiftFormFromDraft(draft: SavedDraft): ShiftDraftForm {
  return {
    title: draft.title ?? "",
    message: draft.message ?? "",
    feedbackBy: draft.feedbackBy,
    lines: draft.items.map((it) => ({
      key: newLineKey(),
      projectId: it.projectId,
      roleId: it.roleId,
      shiftId: it.shiftId ?? null,
      day: it.day ?? it.startsOn,
      count: it.slotCount ?? it.places,
    })),
    connections: draft.connections,
  };
}

/** Whether a line can be asked as it stands: the same checks as save_shift_inquiry_draft (E14 11). */
export function goodLine(context: Pick<ShiftContext, "project" | "others">, line: AskLine): boolean {
  if (!Number.isInteger(line.count) || line.count < 1) return false;
  if (line.shiftId) {
    const found = findShift(context, line.shiftId);
    const need = found?.shift.needs.find((n) => n.roleId === line.roleId);
    return !!found && !!need && found.project.id === line.projectId && found.day === line.day && line.count <= need.open;
  }
  const project = contextProjects(context).find((p) => p.id === line.projectId);
  const hasShifts = !!project?.days.some((d) => d.shifts.length > 0);
  return !!project && hasShifts && project.roles.some((r) => r.id === line.roleId) && line.day >= project.startsOn && line.day <= project.endsOn && line.count <= 999;
}

/** The people that keep at least one line: who already has a job on a project gets none of its lines (E14 5). */
export function reachedShiftPeople(form: Pick<ShiftDraftForm, "lines" | "connections">, context: Pick<ShiftContext, "people">): ShiftPerson[] {
  const projects = new Set(form.lines.map((l) => l.projectId));
  return context.people.filter((p) => form.connections.includes(p.connectionId) && [...projects].some((id) => !p.projects.includes(id)));
}

/** What is wrong before sending (E14 5 and 11). Field items is inquiry.new.error.items.shifts. */
export function checkShiftDraft(form: ShiftDraftForm, context: ShiftContext, now: Date = new Date()): DraftField[] {
  const errors: DraftField[] = [];
  // The title may stay empty here: it is then named after the projects (shiftTitle).
  if (form.message.length > 2000) errors.push("message");
  if (!form.feedbackBy || form.feedbackBy < today(now)) errors.push("deadline");
  if (form.lines.length === 0 || form.lines.length > 500 || !form.lines.every((l) => goodLine(context, l))) errors.push("items");
  if (reachedShiftPeople(form, context).length === 0) errors.push("who");
  return errors;
}

/** The days the lines ask, each once and in order: for the availability of the people (WhoBlock). */
export function askedLineDays(lines: Array<Pick<AskLine, "day">>): string[] {
  return [...new Set(lines.map((l) => l.day))].sort();
}

/** The title of an inquiry per shift that was left empty: the projects of its lines, in order of their start. */
export function shiftTitle(form: Pick<ShiftDraftForm, "title" | "lines">, context: Pick<ShiftContext, "project" | "others">): string {
  if (form.title.trim()) return form.title.trim();
  const names = contextProjects(context)
    .filter((p) => form.lines.some((l) => l.projectId === p.id))
    .sort((a, b) => a.startsOn.localeCompare(b.startsOn))
    .map((p) => p.name);
  return (names.length > 0 ? names.join(", ") : context.project.name).slice(0, 200);
}

/** Bewaren als concept per shift. Versturen stays sendInquiry. */
export async function saveShiftDraft(orgId: string, inquiryId: string | null, form: ShiftDraftForm, context?: Pick<ShiftContext, "project" | "others">): Promise<SaveResult> {
  const rows = await rpc<Array<{ code: string; field: DraftField | null; inquiry_id: string | null }>>("save_shift_inquiry_draft", {
    p_org: orgId,
    p_inquiry: inquiryId,
    p_title: (context ? shiftTitle(form, context) : form.title.trim()) || null,
    p_message: form.message.trim() || null,
    p_feedback_by: form.feedbackBy,
    p_items: form.lines.map((l) => (l.shiftId ? { shiftId: l.shiftId, roleId: l.roleId, slotCount: l.count } : { roleId: l.roleId, day: l.day, slotCount: l.count })),
    p_connections: form.connections,
    p_groups: [],
  });
  const row = rows[0] ?? { code: "unavailable", field: null, inquiry_id: null };
  return { code: row.code, field: row.field, inquiryId: row.inquiry_id };
}

// ------------------------------------------------------------------ D4 and F8 per shift
type LineLike = Pick<ItemBase, "id" | "projectId" | "projectName" | "startsOn" | "endsOn" | "shiftId" | "startsAt">;

export interface DayGroup<T> {
  day: string;
  items: T[];
}

export interface ProjectGroup<T> {
  projectId: string;
  projectName: string;
  items: T[];
  days: Array<DayGroup<T>>;
}

/**
 * The lines per project, then per day (D4 10). A shift past midnight stays on the day it starts. The projects in
 * order of their first day; within a day a day line first, then the shifts by their start.
 */
export function groupLines<T extends LineLike>(items: T[]): Array<ProjectGroup<T>> {
  const sorted = [...items].sort((a, b) => a.startsOn.localeCompare(b.startsOn) || (a.startsAt ?? "").localeCompare(b.startsAt ?? ""));
  const projects = new Map<string, ProjectGroup<T>>();
  for (const item of sorted) {
    const group = projects.get(item.projectId) ?? { projectId: item.projectId, projectName: item.projectName, items: [], days: [] };
    group.items.push(item);
    const last = group.days[group.days.length - 1];
    if (last && last.day === item.startsOn) last.items.push(item);
    else group.days.push({ day: item.startsOn, items: [item] });
    projects.set(item.projectId, group);
  }
  return [...projects.values()];
}

/**
 * How many lines a project has and how many he answered, for answer.project.shifts or answer.project.days: days
 * only when no line of it is on a shift. A line without an answer yet is not counted as answered.
 */
export function projectCount(items: Array<Pick<ItemBase, "id" | "shiftId">>, replies: Array<Pick<Reply, "itemId" | "answer">>): { kind: "shifts" | "days"; count: number; answered: number } {
  const answered = new Set(replies.filter((r) => r.answer).map((r) => r.itemId));
  return {
    kind: items.some((it) => it.shiftId) ? "shifts" : "days",
    count: items.length,
    answered: items.filter((it) => answered.has(it.id)).length,
  };
}

/** Kan ik alles or Kan ik niets for one project: every line of it that can still be answered (D4 10). */
export function answerAll(inquiry: MyInquiry, replies: Reply[], projectId: string, answer: "yes" | "no"): Reply[] {
  return replies.map((reply) => {
    const item = inquiry.items.find((it) => it.id === reply.itemId);
    return item && item.projectId === projectId && canAnswer(inquiry, item) ? { ...reply, answer, days: [] } : reply;
  });
}

/** The agreement, the proposal and the remark of his answer for one project: once, for all its lines. */
export interface ProjectReply {
  projectId: string;
  agreementId: string | null;
  terms: TermsValues | null;
  termsNote: string;
  note: string;
}

/** The agreements he can choose for a project: those that hold on every line of it. */
export function projectAgreements(inquiry: MyInquiry, projectId: string): Agreement[] {
  const lines = inquiry.items.filter((it) => it.projectId === projectId);
  const [first, ...rest] = lines;
  if (!first) return [];
  return first.agreements.filter((a) => rest.every((it) => it.agreements.some((b) => b.id === a.id)));
}

/** What he sent before for this project, else the one agreement that holds. */
export function projectReplyFrom(inquiry: MyInquiry, projectId: string): ProjectReply {
  const lines = inquiry.items.filter((it) => it.projectId === projectId);
  const given = lines.map((it) => it.response).find((r) => r && r.answer !== "no") ?? null;
  const note = lines.map((it) => it.response?.note).find((n) => !!n) ?? "";
  const agreements = projectAgreements(inquiry, projectId);
  return {
    projectId,
    agreementId: given?.agreementId ?? (agreements.length === 1 ? agreements[0]!.id : null),
    terms: given?.proposedTerms ?? null,
    termsNote: given?.termsNote ?? "",
    note,
  };
}

export function projectRepliesFrom(inquiry: MyInquiry): ProjectReply[] {
  return [...new Set(inquiry.items.map((it) => it.projectId))].map((id) => projectReplyFrom(inquiry, id));
}

/**
 * What is wrong before sending, per project (D4 10): with a yes on a line, the agreement when there is more than
 * one to choose from, or the proposal when it is incomplete. Lines left empty are no answer yet, not a no (D4 5):
 * sending part of it is fine.
 */
export function checkShiftReplies(inquiry: MyInquiry, replies: Reply[], projects: ProjectReply[]): Map<string, ReplyError> {
  const errors = new Map<string, ReplyError>();
  for (const project of projects) {
    const yes = replies.some((r) => {
      const item = inquiry.items.find((it) => it.id === r.itemId);
      return !!item && item.projectId === project.projectId && r.answer === "yes" && canAnswer(inquiry, item);
    });
    if (!yes) continue;
    const agreements = projectAgreements(inquiry, project.projectId);
    if (project.terms && Object.keys(checkTerms(project.terms, "job")).length > 0) errors.set(project.projectId, "terms");
    else if (!project.terms && project.agreementId && !agreements.some((a) => a.id === project.agreementId)) errors.set(project.projectId, "agreement");
    else if (!project.terms && !project.agreementId && agreements.length > 1) errors.set(project.projectId, "agreement");
  }
  return errors;
}

/** The lines that are still open to him: no outcome yet and a yes or no only (no Kan ik deels on a shift or a day). */
export function shiftAnswers(inquiry: MyInquiry, replies: Reply[], projects: ProjectReply[]) {
  const byProject = new Map(projects.map((p) => [p.projectId, p] as const));
  return replies.flatMap((r) => {
    const item = inquiry.items.find((it) => it.id === r.itemId);
    if (!item || !canAnswer(inquiry, item) || (r.answer !== "yes" && r.answer !== "no")) return [];
    const project = byProject.get(item.projectId);
    const note = project?.note.trim() ?? "";
    // The remark is his for the whole project, also when he says Kan ik niet (answer.otherTimes). The agreement
    // and a proposal go the same on every yes of the project: the database takes one per project.
    return [{
      itemId: r.itemId,
      answer: r.answer,
      ...(note ? { note } : {}),
      ...(r.answer === "yes" && project?.agreementId && !project.terms ? { agreementId: project.agreementId } : {}),
      ...(r.answer === "yes" && project?.terms ? { terms: toRow(completeTerms(project.terms)) } : {}),
      ...(r.answer === "yes" && project?.terms && project.termsNote.trim() ? { termsNote: project.termsNote.trim() } : {}),
    }];
  });
}

/** Antwoord versturen per shift: respond-to-inquiry, with the terms of the project copied onto each of its lines. */
export function respondShifts(inquiryId: string, inquiry: MyInquiry, replies: Reply[], projects: ProjectReply[]): Promise<FunctionResult<{ validUntil: string | null }>> {
  return callWithSession("respond-to-inquiry", { inquiryId, answers: shiftAnswers(inquiry, replies, projects) });
}

/** The start and the end of a line in time: the shift, else its days in Dutch time. */
function lineSpan(item: Pick<ItemBase, "startsOn" | "endsOn" | "startsAt" | "endsAt">): [number, number] {
  if (item.startsAt && item.endsAt) return [Date.parse(item.startsAt), Date.parse(item.endsAt)];
  return [Date.parse(shiftMoment(item.startsOn, "00:00")), Date.parse(shiftMoment(addDays(item.endsOn, 1), "00:00"))];
}

/** Two lines at the same time. */
export function sameTime(a: Pick<ItemBase, "startsOn" | "endsOn" | "startsAt" | "endsAt">, b: Pick<ItemBase, "startsOn" | "endsOn" | "startsAt" | "endsAt">): boolean {
  const [a0, a1] = lineSpan(a);
  const [b0, b1] = lineSpan(b);
  return a0 < b1 && b0 < a1;
}

/** The lines where he says yes while another yes is at the same time: that may, the company chooses (answer.sameTime). */
export function sameTimeYes(inquiry: MyInquiry, replies: Reply[]): Set<string> {
  const yes = replies.filter((r) => r.answer === "yes").map((r) => inquiry.items.find((it) => it.id === r.itemId)).filter((it): it is MyItem => !!it);
  const both = new Set<string>();
  for (const [n, a] of yes.entries()) {
    for (const b of yes.slice(n + 1)) {
      if (sameTime(a, b)) {
        both.add(a.id);
        both.add(b.id);
      }
    }
  }
  return both;
}

/** On how many lines of a project he was assigned (answer.assigned.shifts), and the job they are on. */
export function assignedOn(inquiry: MyInquiry, projectId: string): { count: number; bookingId: string | null } {
  const lines = inquiry.items.filter((it) => it.projectId === projectId && it.response?.outcome === "assigned");
  return { count: lines.length, bookingId: lines.map((it) => it.response?.bookingId).find((id) => !!id) ?? null };
}

// ------------------------------------------------------------------ Inhuur and E13 at the company
export interface ProjectInquiryDraft {
  id: string;
  title: string | null;
  updatedAt: string;
  createdBy: string | null;
  /** Lines on this project. */
  lines: number;
  projects: number;
}

export interface ProjectInquirySent {
  id: string;
  title: string | null;
  state: InquiryState;
  sentAt: string;
  feedbackBy: string;
  lines: number;
  /** The yes answers on this project that wait for Toewijzen or Dit keer niet (team.waiting.answers). */
  waiting: number;
  people: number;
  answered: number;
  projects: number;
}

/** Wat op je wacht in Inhuur: the concepts and the running inquiries per shift of this project (J2). */
export interface ProjectInquiries {
  drafts: ProjectInquiryDraft[];
  sent: ProjectInquirySent[];
}

export async function fetchProjectInquiries(projectId: string): Promise<ProjectInquiries> {
  return (await rpc<ProjectInquiries | null>("project_inquiries", { p_project: projectId })) ?? { drafts: [], sent: [] };
}

/** One project of an inquiry: its places and how many are assigned (inquiries.row.places). */
export interface InquiryProject {
  id: string;
  name: string;
  startsOn: string;
  total: number;
  assigned: number;
}

export interface InquiryProjects {
  id: string;
  title: string | null;
  state: InquiryState;
  perShift: boolean;
  projects: InquiryProject[];
}

/** E13 10: an inquiry over more projects opens as this short list, each to its Inhuur (inquiry.projects.*). */
export async function fetchInquiryProjects(inquiryId: string): Promise<InquiryProjects | null> {
  return rpc<InquiryProjects | null>("inquiry_projects", { p_inquiry: inquiryId });
}

export interface AnswerLine extends Item {
  assigned: number;
  /** Places still to assign on this line. */
  open: number;
}

export interface PersonAnswer {
  id: string;
  itemId: string;
  answer: Answer;
  note: string | null;
  respondedAt: string;
  changedAt: string | null;
  validUntil: string | null;
  outcome: Outcome | null;
  decidedAt: string | null;
  /** He said yes on this other project at the same time (inquiry.answer.alsoProject). */
  alsoProject: string | null;
}

export interface PersonTerms {
  agreementId: string | null;
  agreementName: string | null;
  proposedTerms: TermsValues | null;
  termsNote: string | null;
  note: string | null;
}

export interface AnswerPerson {
  recipientId: string;
  connectionId: string;
  name: string;
  orgName: string | null;
  viewedAt: string | null;
  respondedAt: string | null;
  remindedAt: string | null;
  /** Null for a project lead (E00). */
  hasAgreement: boolean | null;
  /** He already had a job on this project and got none of its lines. */
  skipped: boolean;
  bookingId: string | null;
  bookingState: string | null;
  /** The one agreement or proposal of his answer for this project. */
  terms: PersonTerms | null;
  answers: PersonAnswer[];
}

/** Bekijk antwoorden in Inhuur (E15 10): this inquiry for this project only, the people in order of arrival. */
export interface ProjectAnswers {
  id: string;
  title: string | null;
  message: string | null;
  state: InquiryState;
  sentAt: string | null;
  closedAt: string | null;
  feedbackBy: string;
  perShift: boolean;
  projectId: string;
  createdBy: string | null;
  projects: InquiryProject[];
  lines: AnswerLine[];
  people: AnswerPerson[];
}

type RawProjectAnswers = Omit<ProjectAnswers, "people"> & {
  people: Array<Omit<AnswerPerson, "terms"> & { terms: (Omit<PersonTerms, "proposedTerms"> & { proposedTerms: TermsRow | null }) | null }>;
};

export function projectAnswersFrom(raw: RawProjectAnswers): ProjectAnswers {
  return {
    ...raw,
    people: raw.people.map((p) => ({
      ...p,
      terms: p.terms ? { ...p.terms, proposedTerms: p.terms.proposedTerms ? fromRow(p.terms.proposedTerms) : null } : null,
    })),
  };
}

export async function fetchProjectAnswers(inquiryId: string, projectId: string): Promise<ProjectAnswers | null> {
  const raw = await rpc<RawProjectAnswers | null>("project_inquiry_answers", { p_inquiry: inquiryId, p_project: projectId });
  return raw ? projectAnswersFrom(raw) : null;
}

/** His yes answers that still wait for a decision, on lines that are not full: what Toewijzen can take. */
export function assignable(person: Pick<AnswerPerson, "answers">, lines: Array<Pick<AnswerLine, "id" | "open">>): PersonAnswer[] {
  const open = new Map(lines.map((l) => [l.id, l.open] as const));
  return person.answers.filter((a) => a.answer === "yes" && !a.outcome && (open.get(a.itemId) ?? 0) > 0);
}

/**
 * One place per shift: his other yes answers on the same shift as this one, in another role. Toewijzen takes one of
 * them; the database refuses two.
 */
export function sameShift(answerId: string, answers: Array<Pick<PersonAnswer, "id" | "itemId">>, lines: Array<Pick<AnswerLine, "id" | "shiftId">>): string[] {
  const shiftOf = new Map(lines.map((l) => [l.id, l.shiftId ?? null] as const));
  const shift = shiftOf.get(answers.find((a) => a.id === answerId)?.itemId ?? "");
  return shift ? answers.filter((a) => a.id !== answerId && shiftOf.get(a.itemId) === shift).map((a) => a.id) : [];
}

/** What starts unticked: of his yes answers on one shift only the first is ticked. */
export function untickedAtStart(answers: Array<Pick<PersonAnswer, "id" | "itemId">>, lines: Array<Pick<AnswerLine, "id" | "shiftId">>): Set<string> {
  const unticked = new Set<string>();
  for (const a of answers) {
    if (!unticked.has(a.id)) for (const other of sameShift(a.id, answers, lines)) unticked.add(other);
  }
  return unticked;
}

/** Toewijzen on a part of his yeses: the rest of his yes on this project becomes Dit keer niet (inquiry.assign.partly). */
export function assignIsPartly(person: Pick<AnswerPerson, "answers">, chosen: string[]): boolean {
  const picked = new Set(chosen);
  return person.answers.some((a) => a.answer === "yes" && !a.outcome && !picked.has(a.id));
}

/** Per line who answered and how, in order of arrival: the view per place. */
export function answersPerLine(answers: Pick<ProjectAnswers, "lines" | "people">): Map<string, Array<{ person: AnswerPerson; answer: PersonAnswer }>> {
  const perLine = new Map(answers.lines.map((l) => [l.id, [] as Array<{ person: AnswerPerson; answer: PersonAnswer }>] as const));
  for (const person of answers.people) {
    for (const answer of person.answers) perLine.get(answer.itemId)?.push({ person, answer });
  }
  return perLine;
}

/** The yes answers without an outcome yet (team.waiting.answers). */
export function waitingAnswers(answers: Pick<ProjectAnswers, "people">): number {
  return answers.people.reduce((n, p) => n + p.answers.filter((a) => a.answer === "yes" && !a.outcome).length, 0);
}

/** A shift of the job, as assign-inquiry gives it back. */
export interface AssignedShift {
  name: string;
  day: string;
  start: string;
  end: string;
  nextDay: boolean;
  shiftId: string | null;
  roleName: string;
}

export interface ShiftAssignResult {
  result: "accepted" | "invited" | "draft" | "added" | "not_this_time";
  projectId: string | null;
  bookingId?: string | null;
  bookingState?: string | null;
  /** How many lines got Dit keer niet in the same step. */
  notThisTime?: number;
  assigned?: number;
  count?: number;
  shifts?: AssignedShift[];
}

/**
 * Toewijzen or Dit keer niet per person and project (E15 10, J2): the chosen yes answers of one person on one
 * project become one job. Within the date of his answer the job and his shifts are accepted; after it an
 * invitation per shift; without terms a concept for Persoon inhuren (E6, ?concept=bookingId). His other yes
 * answers on this project become Dit keer niet in the same step.
 */
export function assignShifts(input: { recipientId: string; projectId: string; responseIds: string[]; action: "assign" | "not_this_time" }): Promise<FunctionResult<ShiftAssignResult>> {
  return callWithSession("assign-inquiry", input);
}

/** For /uitvragen/nieuw (inquiries.choose): the projects that run, and whether they have shifts (to Inhuur) or not (E14). */
export interface ChoosableProject {
  id: string;
  name: string;
  startsOn: string;
  endsOn: string;
  hasShifts: boolean;
}

export async function fetchChoosableProjects(orgId: string, now: Date = new Date()): Promise<ChoosableProject[]> {
  const { data, error } = await client()
    .from("projects")
    .select("id, name, starts_on, ends_on")
    .eq("org_id", orgId)
    .is("archived_at", null)
    .gte("ends_on", today(now))
    .order("starts_on")
    .order("name");
  if (error) throw error;
  const projects = data ?? [];
  if (projects.length === 0) return [];
  const shifts = await client().from("shifts").select("project_id").in("project_id", projects.map((p) => p.id)).is("removed_at", null);
  if (shifts.error) throw shifts.error;
  const withShifts = new Set((shifts.data ?? []).map((s) => s.project_id));
  return projects.map((p) => ({ id: p.id, name: p.name, startsOn: p.starts_on, endsOn: p.ends_on, hasShifts: withShifts.has(p.id) }));
}
