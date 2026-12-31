// The step Uitvragen of a project (J16, BOUWPLAN U.4, DATABASE 16.5): one inquiry to the whole network. Who you can
// ask comes from ask_network, the crew of a supplier from crew_for_client, what came back from project_asks. Saving
// goes through save_project_inquiry, sending through send-ask; Herinneren, Sluiten and Plekken bijvragen through their
// functions. Kordis fills nothing in by itself and ranks nobody: the lists are by name.
import { callWithSession } from "~/core/auth/session";
import type { FunctionResult } from "~/core/data/callFunction";
import { getSupabase } from "~/core/data/supabase";
import { addDays, today } from "~/core/i18n/format";
import { fromRow, type TermsRow } from "~/core/patterns/terms/termsSchema";
import type { TermsValues } from "~/core/patterns/types";

function client() {
  const c = getSupabase();
  if (!c) throw new Error("Supabase is not configured");
  return c;
}

/** The functions of 0104 are not in the generated types until the migration is on the project. */
async function rpc<T>(name: string, args: Record<string, unknown>): Promise<T> {
  const { data, error } = await client().rpc(name as never, args as never);
  if (error) throw error;
  return data as T;
}

/** J16 4.2: per shift whether he can. A clash never says why, nor for whom. */
export type ShiftAnswer = "can" | "busy" | "held" | "unknown";

export interface NetWorker {
  connectionId: string;
  name: string;
  orgId: string | null;
  businessName: string | null;
  standing: boolean;
  /** The roles of this project he did for you before, or a supplier has crew for: for the filter on role. */
  roleIds: string[];
  shifts: Array<{ shiftId: string; answer: ShiftAnswer; onProject: boolean }>;
}

export interface NetSupplier {
  supplierConnectionId: string;
  orgId: string;
  name: string;
  /** The supplier set its crew visible for you (J10): names besides the counts. */
  visible: boolean;
  /** The roles of this project he did for you before, or a supplier has crew for: for the filter on role. */
  roleIds: string[];
}

export interface Network {
  workers: NetWorker[];
  suppliers: NetSupplier[];
}

export const networkKey = (projectId: string, shiftIds: string[]) => ["askNetwork", projectId, [...shiftIds].sort().join(",")];

export async function fetchNetwork(projectId: string, shiftIds: string[]): Promise<Network | null> {
  return rpc<Network | null>("ask_network", { p_project: projectId, p_shifts: shiftIds });
}

/** One party in the list: a zzp'er, a supplier, or a zzp'er who also supplies crew, once (J16 4.2). */
export interface Party {
  key: string;
  name: string;
  worker: NetWorker | null;
  supplier: NetSupplier | null;
}

export type PartyKind = "worker" | "supplier" | "both";

export const partyKind = (p: Party): PartyKind => (p.worker && p.supplier ? "both" : p.worker ? "worker" : "supplier");

/** The zzp'ers and the suppliers in one list, by name; a zzp'er whose business supplies crew is one line. */
export function parties(net: Network): Party[] {
  const byOrg = new Map(net.suppliers.map((s) => [s.orgId, s]));
  const used = new Set<string>();
  const list: Party[] = net.workers.map((w) => {
    const supplier = w.orgId ? (byOrg.get(w.orgId) ?? null) : null;
    if (supplier) used.add(supplier.supplierConnectionId);
    return { key: `w-${w.connectionId}`, name: w.name, worker: w, supplier };
  });
  for (const s of net.suppliers) {
    if (!used.has(s.supplierConnectionId)) list.push({ key: `s-${s.supplierConnectionId}`, name: s.name, worker: null, supplier: s });
  }
  return list.sort((a, b) => a.name.localeCompare(b.name, "nl") || a.key.localeCompare(b.key));
}

/** Kan op alles, Kan op {n} van {m}, or Kan niet: the shifts he can, of the shifts he is not on already. */
export function canWord(worker: NetWorker, shiftIds: string[]): { can: number; total: number } {
  const own = worker.shifts.filter((s) => shiftIds.includes(s.shiftId) && !s.onProject);
  return { can: own.filter((s) => s.answer === "can").length, total: own.length };
}

/** What crew_for_client (0102) gives: counts per shift and role, names only when the supplier shows them. */
export interface CrewForClient {
  visible: boolean;
  lines: Array<{ shiftId: string; roleId: string; available: number }>;
  people: Array<{ crewMemberId: string; name: string; shifts: Array<{ shiftId: string; roleId: string; answer: ShiftAnswer }> }>;
}

export const crewKey = (supplierConnectionId: string, projectId: string) => ["askCrew", supplierConnectionId, projectId];

export async function fetchCrew(supplierConnectionId: string, projectId: string): Promise<CrewForClient | null> {
  return rpc<CrewForClient | null>("crew_for_client", { p_connection: supplierConnectionId, p_project: projectId });
}

// What came back (J16 5).

export type RecipientState = "asked" | "seen" | "answered" | "lapsed";
export type SupplierState = "new" | "seen" | "names" | "declined" | "closed";

/** What he said per line (0120): his answer, his own times, and for owner and planner the terms. */
export interface AskAnswer {
  index: number;
  answer: "yes" | "no";
  startsAt: string | null;
  endsAt: string | null;
  state: "open" | "assigned" | "notThisTime" | "lapsed";
  /** Other terms than the standing agreement: they wait for Akkoord or Niet akkoord. */
  decision: "pending" | "accepted" | "declined" | null;
  terms: { source: "agreement" | "own"; values: TermsValues; note: string | null } | null;
}

export interface AskRecipient {
  recipientId: string;
  connectionId: string;
  name: string;
  businessName: string | null;
  /** A signed standing agreement holds for a role he is asked for. */
  agreement: boolean;
  answers: AskAnswer[];
  /** The first shift he stands on: then he cannot be taken out of the inquiry. */
  placedShift: string | null;
  remindedAt: string | null;
  /** The line numbers he is not asked for. */
  skip: number[];
  state: RecipientState;
  yes: number;
  /** The first day one of his yes lapses, without your akkoord. */
  lapsesOn: string | null;
  remindable: boolean;
  /** The line numbers he has a job on: they cannot go at Aanpassen (U.9). */
  jobs: number[];
  /** The line numbers he said yes on, still open. */
  yesLines: number[];
}

export interface AskSupplierLine {
  index: number;
  count: number;
  preferred: string[];
}

export interface AskSupplier {
  supplierConnectionId: string;
  name: string;
  /** A sent inquiry: the request at the supplier. */
  requestId?: string;
  state?: SupplierState;
  filled?: number;
  total?: number;
  unavailable?: number;
  unavailablePlaces?: Array<{ shiftId: string; roleId: string }>;
  remindable?: boolean;
  /** A concept: what you chose. */
  lines?: AskSupplierLine[];
  /** The names it sent, per place, and whether you chose that one in Inplannen (0120). */
  names?: Array<{ shiftId: string; roleId: string; name: string; chosen: boolean }>;
  /** Whom you like to see, and whether that name came. */
  preferred?: Array<{ name: string; sent: boolean }>;
  /** The first shift one of its names stands on: then it cannot be taken out of the inquiry. */
  placedShift?: string | null;
  remindedAt?: string | null;
  /** A sent request, per shift and role: how many asked, how many named, and the open places that can go (U.9). */
  counts?: AskSupplierCount[];
}

export interface AskSupplierCount {
  shiftId: string;
  roleId: string;
  total: number;
  filled: number;
  /** Places of this line the supplier cannot supply. */
  unavailable: number;
  openAssignments: string[];
}

export interface AskItem {
  /** The line itself, for Aanpassen and Plekken erbij (U.9). */
  id: string;
  index: number;
  shiftId: string | null;
  roleId: string;
  day: string;
  slotCount: number;
}

export interface ProjectAsk {
  id: string;
  state: "draft" | "sent" | "closed";
  message: string | null;
  feedbackBy: string | null;
  sentAt: string | null;
  updatedAt: string;
  createdBy: string;
  mine: boolean;
  /** He may remind, close and throw away: owner and planner, or the project lead who made it (J16 7). */
  canAct: boolean;
  places: number;
  items: AskItem[];
  provisional: number;
  lapsing: number;
  recipients: AskRecipient[];
  suppliers: AskSupplier[];
  people: number;
  answered: number;
  /** Everyone removed and no crew request running: not shown or counted (ARCHITECTUUR 3.144). */
  empty?: boolean;
}

export const asksKey = (projectId: string) => ["projectAsks", projectId];

export async function fetchProjectAsks(projectId: string): Promise<ProjectAsk[] | null> {
  type RawAnswer = Omit<AskAnswer, "terms"> & { terms: { source: "agreement" | "own"; values: TermsRow; note?: string | null } | null };
  type Raw = Omit<ProjectAsk, "recipients"> & { recipients: Array<Omit<AskRecipient, "answers"> & { answers?: RawAnswer[] }> };
  const data = await rpc<{ inquiries: Raw[] } | null>("project_asks", { p_project: projectId });
  if (!data) return null;
  return data.inquiries.map((ask) => ({
    ...ask,
    recipients: ask.recipients.map((r) => ({
      ...r,
      answers: (r.answers ?? []).map((a) => ({
        ...a,
        terms: a.terms ? { source: a.terms.source, values: fromRow(a.terms.values), note: a.terms.note ?? null } : null,
      })),
    })),
  }));
}

// The form of the panel (J16 4).

/** One open place to choose: a role on a shift, with how many are open and not asked. */
export interface Place {
  key: string;
  shiftId: string;
  roleId: string;
  day: string;
  startsAt: string;
  endsAt: string;
  /** The name of the shift alone, such as Opbouw. */
  shiftName: string | null;
  roleName: string;
  /** The shift as one line: its name and the times (useShiftText). Under a day heading. */
  shiftLabel: string;
  /** The day and the shift in one line, for where no day heading stands above it (the panel, crew, Plekken bijvragen). */
  whenLabel: string;
  open: number;
}

export const placeKey = (shiftId: string, roleId: string) => `${shiftId}|${roleId}`;

export interface WorkerChoice {
  /** The shifts he is not asked for. */
  off: string[];
}

export interface SupplierChoice {
  /** Per place how many of his crew, and the names you prefer. */
  lines: Record<string, { count: number; preferred: string[] }>;
}

export interface AskForm {
  /** Per chosen place how many you look for. */
  places: Record<string, number>;
  workers: Record<string, WorkerChoice>;
  suppliers: Record<string, SupplierChoice>;
  message: string;
  feedbackBy: string | null;
}

/** Standard three days from today, never after the first chosen day (J16 4.3). */
export function defaultFeedbackBy(firstDay: string | null, now: Date = new Date()): string {
  const three = addDays(today(now), 3);
  return firstDay && firstDay < three ? (firstDay < today(now) ? today(now) : firstDay) : three;
}

export function emptyForm(chosen: Place[], now: Date = new Date()): AskForm {
  const firstDay = chosen.map((p) => p.day).sort()[0] ?? null;
  return {
    places: Object.fromEntries(chosen.map((p) => [p.key, p.open])),
    workers: {},
    suppliers: {},
    message: "",
    feedbackBy: defaultFeedbackBy(firstDay, now),
  };
}

/** A concept again as a form: what you chose, as you left it. */
export function formFromAsk(ask: ProjectAsk): AskForm {
  const items = new Map(ask.items.map((it) => [it.index, it]));
  const keyOf = (index: number) => {
    const it = items.get(index);
    return it?.shiftId ? placeKey(it.shiftId, it.roleId) : null;
  };
  const shiftsOf = (indexes: number[]) => [...new Set(indexes.map((i) => items.get(i)?.shiftId).filter((s): s is string => !!s))];
  return {
    places: Object.fromEntries(ask.items.filter((it) => it.shiftId).map((it) => [placeKey(it.shiftId as string, it.roleId), it.slotCount])),
    workers: Object.fromEntries(ask.recipients.map((r) => {
      // A shift is off when every line on it is skipped.
      const off = shiftsOf(r.skip).filter((shift) =>
        ask.items.filter((it) => it.shiftId === shift).every((it) => r.skip.includes(it.index)));
      return [r.connectionId, { off }];
    })),
    suppliers: Object.fromEntries(ask.suppliers.map((s) => [s.supplierConnectionId, {
      lines: Object.fromEntries((s.lines ?? []).flatMap((l) => {
        const key = keyOf(l.index);
        return key ? [[key, { count: l.count, preferred: l.preferred }]] : [];
      })),
    }])),
    message: ask.message ?? "",
    feedbackBy: ask.feedbackBy,
  };
}

/** The shifts a zzp'er is asked for at first: those he can, or of which we do not know; not when he is busy, held or on it. */
export function defaultOff(worker: NetWorker, shiftIds: string[]): string[] {
  return worker.shifts
    .filter((s) => shiftIds.includes(s.shiftId) && (s.answer === "busy" || s.answer === "held" || s.onProject))
    .map((s) => s.shiftId);
}

export const LINE_MAX = 100;
export const ASK_MAX = 500;

export type AskError =
  | { key: "noPlaces" }
  | { key: "nobody" }
  | { key: "empty"; name: string }
  | { key: "message" }
  | { key: "feedbackBy" }
  | { key: "feedbackByLate"; date: string }
  | { key: "tooMany"; count: number }
  | { key: "lineMax" };

/** What stops sending, first what matters most. Saving a concept asks only for a place. */
export function checkAsk(form: AskForm, chosen: Place[], names: Map<string, string>, now: Date = new Date()): AskError[] {
  const errors: AskError[] = [];
  const keys = chosen.map((p) => p.key).filter((k) => (form.places[k] ?? 0) > 0);
  if (keys.length === 0) errors.push({ key: "noPlaces" });
  const total = keys.reduce((n, k) => n + (form.places[k] ?? 0), 0);
  if (total > ASK_MAX) errors.push({ key: "tooMany", count: total });
  const workers = Object.keys(form.workers);
  const suppliers = Object.keys(form.suppliers);
  if (workers.length + suppliers.length === 0) errors.push({ key: "nobody" });
  const shifts = new Set(keys.map((k) => k.split("|")[0]));
  for (const id of workers) {
    const off = new Set(form.workers[id]?.off ?? []);
    if (![...shifts].some((s) => !off.has(s as string))) errors.push({ key: "empty", name: names.get(id) ?? "" });
  }
  for (const id of suppliers) {
    const lines = Object.entries(form.suppliers[id]?.lines ?? {}).filter(([k, l]) => keys.includes(k) && l.count > 0);
    if (lines.length === 0) errors.push({ key: "empty", name: names.get(id) ?? "" });
    if (lines.some(([k, l]) => l.count > Math.min(LINE_MAX, form.places[k] ?? 0))) errors.push({ key: "lineMax" });
  }
  if (form.message.length > 2000) errors.push({ key: "message" });
  const firstDay = chosen.filter((p) => keys.includes(p.key)).map((p) => p.day).sort()[0];
  if (!form.feedbackBy || form.feedbackBy < today(now)) errors.push({ key: "feedbackBy" });
  else if (firstDay && form.feedbackBy > firstDay) errors.push({ key: "feedbackByLate", date: firstDay });
  return errors;
}

/** The arguments of save_project_inquiry: the lines, who is asked for which, and the suppliers per line. */
export function askPayload(form: AskForm, chosen: Place[]) {
  const lines = chosen.filter((p) => (form.places[p.key] ?? 0) > 0);
  const items = lines.map((p) => ({ shiftId: p.shiftId, roleId: p.roleId, slotCount: form.places[p.key] }));
  const people = Object.entries(form.workers).map(([connectionId, w]) => ({
    connectionId,
    skip: lines.flatMap((p, index) => (w.off.includes(p.shiftId) ? [index] : [])),
  }));
  const suppliers = Object.entries(form.suppliers).map(([supplierConnectionId, s]) => ({
    supplierConnectionId,
    lines: lines.flatMap((p, index) => {
      const l = s.lines[p.key];
      return l && l.count > 0 ? [{ index, count: l.count, preferred: l.preferred.slice(0, l.count) }] : [];
    }),
  })).filter((s) => s.lines.length > 0);
  return { items, people, suppliers };
}

export type SaveAsk = { ok: true; inquiryId: string } | { ok: false; code: string; field?: string };

export async function saveAsk(projectId: string, inquiryId: string | null, form: AskForm, chosen: Place[]): Promise<SaveAsk> {
  const { items, people, suppliers } = askPayload(form, chosen);
  const result = await rpc<{ code: string; inquiryId?: string; field?: string }>("save_project_inquiry", {
    p_project: projectId,
    p_inquiry: inquiryId,
    p_message: form.message.trim() || null,
    p_feedback_by: form.feedbackBy,
    p_items: items,
    p_people: people,
    p_suppliers: suppliers,
  });
  return result.code === "ok" && result.inquiryId
    ? { ok: true, inquiryId: result.inquiryId }
    : { ok: false, code: result.code, field: result.field };
}

export function sendAsk(inquiryId: string): Promise<FunctionResult<{ inquiryId: string; merged: boolean; sent: number; changed: number; crewRequests: number; mailed: number }>> {
  return callWithSession("send-ask", { inquiryId });
}

export function remindAsk(inquiryId: string, to: { recipientId: string } | { requestId: string }): Promise<FunctionResult<{ reminded: number; mailed: number }>> {
  return callWithSession("remind-inquiry", { inquiryId, ...to });
}

export function closeAsk(inquiryId: string): Promise<FunctionResult<{ state: string; mailed: number }>> {
  return callWithSession("close-inquiry", { inquiryId, action: "close" });
}

export async function discardAsk(inquiryId: string): Promise<{ code: string }> {
  return rpc<{ code: string }>("discard_project_inquiry", { p_inquiry: inquiryId });
}

/** Plekken bijvragen (J16 6): more places in the running request of a supplier. */
export function addAskPlaces(requestId: string, places: Array<{ shiftId: string; roleId: string; count: number }>): Promise<FunctionResult<{ requestId: string }>> {
  return callWithSession("add-crew-slots", { requestId, slots: places });
}

// A sent inquiry stays workable (U.9, DATABASE 16.9): each through its edge function.

/** Aanpassen: the lines he is asked, by their id. */
export function updateAskRecipient(recipientId: string, items: string[]): Promise<FunctionResult<{ changed: boolean; added: number; removed: number; mailed: number }>> {
  return callWithSession("update-ask-recipient", { recipientId, items });
}

/** Verwijderen uit de uitvraag. */
export function removeAskRecipient(recipientId: string): Promise<FunctionResult<{ jobs: number; mailed: number }>> {
  return callWithSession("remove-ask-recipient", { recipientId });
}

/** Bericht en datum wijzigen. */
export function updateAskMessage(inquiryId: string, message: string | null, feedbackBy: string): Promise<FunctionResult<{ changed: boolean }>> {
  return callWithSession("update-ask-message", { inquiryId, message, feedbackBy });
}

/** Aantal aanpassen at a supplier, fewer: one open place of the request goes (Plek intrekken). */
export function withdrawAskSlot(assignmentId: string): Promise<FunctionResult<Record<string, never>>> {
  return callWithSession("withdraw-crew-slot", { assignmentId });
}

/** Verwijderen uit de uitvraag for a supplier: the whole request goes (Aanvraag intrekken). */
export function withdrawAskRequest(requestId: string): Promise<FunctionResult<Record<string, never>>> {
  return callWithSession("withdraw-crew-request", { requestId });
}

/** Akkoord or Niet akkoord on the other terms he asks (0120): it holds for this inquiry alone. */
export function decideAskTerms(recipientId: string, accept: boolean): Promise<FunctionResult<{ count: number }>> {
  return callWithSession("decide-ask-terms", { recipientId, accept });
}

// Lopend (J16, O.49a): what the tiles and the rows say. Kordis counts, it ranks nobody.

/** For in a sentence: the first name of a person. A company keeps its whole name. */
export const shortName = (name: string) => name.trim().split(/\s+/)[0] ?? name;

export const asksTerms = (r: AskRecipient) => r.answers.some((a) => a.decision === "pending" && a.state === "open");

const standing = (a: AskAnswer) => a.answer === "yes" && (a.state === "assigned" || (a.state === "open" && a.decision !== "pending"));

export type RecipientStand = "terms" | "yes" | "declined" | "lapsed" | "no" | "none";

/** The pill of a zzp'er: what asks something of you first, then what he said. */
export function standOf(r: AskRecipient): RecipientStand {
  if (asksTerms(r)) return "terms";
  if (r.answers.some(standing)) return "yes";
  if (r.answers.some((a) => a.decision === "declined")) return "declined";
  if (r.answers.some((a) => a.answer === "yes" && a.state === "lapsed")) return "lapsed";
  return r.answers.length > 0 ? "no" : "none";
}

/** Whether he, or a supplier, has not said anything yet and can be reminded. */
export const waitsForAnswer = (who: AskRecipient | AskSupplier) =>
  Boolean(who.remindable) && ("recipientId" in who ? who.answers.length === 0 : who.state === "new" || who.state === "seen");

export interface RunFigures {
  workers: number;
  crews: number;
  /** Zzp'ers with a yes, and suppliers that sent names. */
  yes: number;
  /** Different people to choose from: a yes or a name, on no place yet. */
  people: number;
  /** Whose yes lapses before the first shift. */
  lapsing: Array<{ name: string; date: string }>;
  firstDay: string | null;
  /** Who asks other terms. */
  terms: AskRecipient[];
  /** Open places nobody is asked for. */
  unasked: Place[];
  unaskedCount: number;
}

export function runFigures(asks: ProjectAsk[], places: Array<Place & { asked: number; yes: number }>): RunFigures {
  const recipients = asks.flatMap((a) => a.recipients);
  const suppliers = asks.flatMap((a) => a.suppliers).filter((s) => s.requestId);
  const names = suppliers.map((s) => ({ s, names: s.names ?? [] }));
  const firstDay = places.map((p) => p.day).sort()[0] ?? null;
  const unasked = places.filter((p) => p.open > 0 && p.asked + p.yes === 0);
  const canCome = recipients.filter((r) => !r.placedShift && r.answers.some((a) => a.state === "open" && standing(a)));
  return {
    workers: new Set(recipients.map((r) => r.connectionId)).size,
    crews: new Set(suppliers.map((s) => s.supplierConnectionId)).size,
    yes:
      new Set(recipients.filter((r) => r.answers.some(standing)).map((r) => r.connectionId)).size +
      new Set(names.filter((n) => n.names.length > 0).map((n) => n.s.supplierConnectionId)).size,
    people:
      new Set(canCome.map((r) => r.connectionId)).size +
      new Set(names.flatMap((n) => n.names.filter((x) => !x.chosen).map((x) => `${n.s.supplierConnectionId}|${x.name}`))).size,
    lapsing: recipients.flatMap((r) =>
      r.lapsesOn && firstDay && r.lapsesOn < firstDay && r.answers.some((a) => a.state === "open" && standing(a))
        ? [{ name: r.name, date: r.lapsesOn }]
        : [],
    ),
    firstDay,
    terms: recipients.filter(asksTerms),
    unasked,
    unaskedCount: unasked.reduce((n, p) => n + p.open, 0),
  };
}
