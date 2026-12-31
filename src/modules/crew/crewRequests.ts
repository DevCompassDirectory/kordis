// Aanvragen (J11) and a request at the supplier (J12), step P.13a, ARCHITECTUUR 3.108. Reading goes through
// crew_requests_for_supplier, view_crew_request (which marks a new request Bekeken and gives crew_request_detail) and
// crew_candidates, which give nothing to anyone but owner and planner of the supplier. Every write goes through an
// edge function: the writes of 0071 take a p_actor and are for the service role only. The company never reads any
// of this: it gets crew_request_names (J2). A price stands only in De afspraak of J12, never in a row of J11, a
// notification or a mail.
import type { FunctionError, FunctionResult } from "~/core/data/callFunction";
import { callWithSession } from "~/core/auth/session";
import { getSupabase } from "~/core/data/supabase";
import type { TextKey } from "~/core/i18n/resources";
import { href } from "~/core/routing/paths";
import type { RoleCertificate } from "~/core/roles/workRoles";
import type { SurchargeColumns } from "./crewAgreements";

function client() {
  const c = getSupabase();
  if (!c) throw new Error("Supabase is not configured");
  return c;
}

type Raw = Record<string, unknown>;
const arr = (v: unknown): Raw[] => (Array.isArray(v) ? (v as Raw[]) : []);
const str = (v: unknown) => (typeof v === "string" ? v : "");
const strOrNull = (v: unknown) => (typeof v === "string" && v !== "" ? v : null);
const num = (v: unknown) => (typeof v === "number" ? v : Number(v ?? 0) || 0);

/** The word of a request at the supplier (crew_request_word, 0071): busy, answered and expired are worked out. */
export type RequestWord = "new" | "viewed" | "busy" | "answered" | "declined" | "cancelled" | "expired";
const words = new Set<RequestWord>(["new", "viewed", "busy", "answered", "declined", "cancelled", "expired"]);
const asWord = (v: unknown): RequestWord => (words.has(v as RequestWord) ? (v as RequestWord) : "viewed");

/** Afgerond: there is nothing to do anymore (J11 3). A changed shift brings it back to Open. */
export const finishedWords = new Set<RequestWord>(["answered", "declined", "cancelled", "expired"]);

// ------------------------------------------------------------------ J11

export interface RequestRow {
  id: string;
  clientOrgId: string;
  clientName: string;
  projectName: string;
  projectCity: string | null;
  firstDay: string | null;
  lastDay: string | null;
  shifts: number;
  /** Per role of the company how many are asked: no plural for a role name (ARCHITECTUUR 3.90). */
  asked: Array<{ role: string; count: number }>;
  word: RequestWord;
  filled: number;
  total: number;
  changed: boolean;
  waiting: { new: boolean; changed: boolean; signedOff: boolean; declined: boolean; cancelled: boolean };
  hasAgreement: boolean;
  receivedAt: string;
  /** Open places with a preference of the company (U.6, 0106). */
  preferred: number;
}

export function requestRowsFrom(raw: unknown): RequestRow[] {
  return arr(raw).map((r) => {
    const w = (r.waiting ?? {}) as Raw;
    return {
      id: str(r.id),
      clientOrgId: str(r.clientOrgId),
      clientName: str(r.clientName),
      projectName: str(r.projectName),
      projectCity: strOrNull(r.projectCity),
      firstDay: strOrNull(r.firstDay),
      lastDay: strOrNull(r.lastDay),
      shifts: num(r.shifts),
      asked: arr(r.asked).map((a) => ({ role: str(a.role), count: num(a.count) })),
      word: asWord(r.word),
      filled: num(r.filled),
      total: num(r.total),
      changed: r.changed === true,
      waiting: { new: w.new === true, changed: w.changed === true, signedOff: w.signedOff === true, declined: w.declined === true, cancelled: w.cancelled === true },
      hasAgreement: r.hasAgreement === true,
      receivedAt: str(r.receivedAt),
      preferred: num(r.preferred),
    };
  });
}

export async function fetchRequests(orgId: string): Promise<RequestRow[]> {
  const { data, error } = await client().rpc("crew_requests_for_supplier", { p_org: orgId });
  if (error) throw error;
  if (data === null) throw new Error("not_found");
  return requestRowsFrom(data);
}

/** Open first by first day, earliest first; finished by last day, most recent first (J11 3). Never by size or value. */
export function sortRequests(rows: RequestRow[]): RequestRow[] {
  const open = rows.filter((r) => isOpen(r)).sort((a, b) => (a.firstDay ?? "").localeCompare(b.firstDay ?? ""));
  const done = rows.filter((r) => !isOpen(r)).sort((a, b) => (b.lastDay ?? "").localeCompare(a.lastDay ?? ""));
  return [...open, ...done];
}

export const isOpen = (r: Pick<RequestRow, "word" | "changed">) => !finishedWords.has(r.word) || (r.changed && r.word === "answered");

// ------------------------------------------------------------------ J12

/** A slot as the supplier sees it. state: open, member (in service), worker (a zzp'er with a job), unavailable, withdrawn. */
export interface RequestSlot {
  id: string;
  roleId: string;
  state: "open" | "member" | "worker" | "unavailable" | "withdrawn";
  /** What the company sees (assignment_state): requested, crew, crew_change, signed_off; null when the slot is gone there. */
  companyState: string | null;
  kind: "employee" | "worker" | null;
  crewMemberId: string | null;
  name: string | null;
  bookingId: string | null;
  bookingState: string | null;
  /** The days of the job of the zzp'er on it, so that Uitnodigen can add shifts to that job (0085). */
  bookingStartsOn: string | null;
  bookingEndsOn: string | null;
  workerState: "pending" | "awaiting_times" | "accepted" | null;
  /** The message with Niet te leveren. */
  message: string | null;
  /** The job of the zzp'er when the slot opened again because of him, and why (0085); null otherwise. */
  lastBookingId: string | null;
  lastName: string | null;
  lastReason: "declined" | "times" | "withdrew" | "returned" | null;
  /** On an open place: the name the company pointed out (J12 5, U.6). */
  preferred: Preferred | null;
  /** On an open place sent back by the company: its words and whom it sent back. */
  returnNote: string | null;
  returnedName: string | null;
  rateCents: number | null;
  rateUnit: "hour" | "day" | null;
  hoursPerDay: number | null;
  /** Only when the supplier may read his passport. */
  missing: boolean | null;
  clash: { kind: "busy" } | { kind: "own_project"; projectId: string; projectName: string } | null;
}

export interface Preferred {
  crewMemberId: string;
  name: string;
  kind: "employee" | "worker";
  /** Still in his crew; a zzp'er who left can not be confirmed. */
  inCrew: boolean;
  /** Someone in service, or a zzp'er who still shares his name with the clients. */
  shared: boolean;
  answer: Answer;
}

export interface RequestShift {
  id: string;
  day: string;
  name: string;
  startsAt: string;
  endsAt: string;
  started: boolean;
  removed: boolean;
  slots: RequestSlot[];
  /** Per role on this shift how many of the crew with that role can (J12 5, U.6). */
  available: Array<{ roleId: string; free: number; total: number }>;
}

export interface RequestRole {
  roleId: string;
  name: string;
  clientWorkRoleId: string | null;
  certificates: RoleCertificate[];
  /** The role of the supplier that goes with it: the link, or his role with the same name. */
  yourRoleId: string | null;
  linked: boolean;
}

export interface RequestDetail {
  id: string;
  clientOrgId: string;
  clientName: string;
  project: { id: string; name: string; city: string | null; startsOn: string | null; endsOn: string | null };
  sentByName: string;
  sentAt: string;
  word: RequestWord;
  message: string | null;
  /** The company asks to share the names of the crew, and the crew is not visible to it yet (0133). */
  namesAsked: boolean;
  /** Crew leveren aan and the subscription runs (crew_supply_open). */
  open: boolean;
  declinedAt: string | null;
  declinedByName: string | null;
  declineMessage: string | null;
  cancelledAt: string | null;
  cancelledByName: string | null;
  agreement: { id: string; surcharges: SurchargeColumns } | null;
  roles: RequestRole[];
  shifts: RequestShift[];
  /** The old times of a changed shift, per shift, until the supplier says Akkoord (0084). */
  was: Record<string, { startsAt: string; endsAt: string }>;
  /** The inquiry of the company it is part of (U.2), and whether the company closed it (J12, U.6). */
  inquiryId: string | null;
  closed: boolean;
  closedAt: string | null;
  feedbackBy: string | null;
}

function clashFrom(v: unknown): RequestSlot["clash"] {
  if (!v || typeof v !== "object") return null;
  const c = v as Raw;
  if (c.kind === "own_project") return { kind: "own_project", projectId: str(c.projectId), projectName: str(c.projectName) };
  if (c.kind === "busy") return { kind: "busy" };
  return null;
}

export function detailFrom(raw: unknown): RequestDetail | null {
  if (!raw || typeof raw !== "object") return null;
  const d = raw as Raw;
  const p = (d.project ?? {}) as Raw;
  const agreement = d.agreement && typeof d.agreement === "object" ? (d.agreement as Raw) : null;
  const was: RequestDetail["was"] = {};
  const shifts = arr(d.shifts).map((s) => {
    const slots = arr(s.slots).map((x): RequestSlot => {
      if (typeof x.wasStartsAt === "string" && typeof x.wasEndsAt === "string") was[str(s.id)] = { startsAt: x.wasStartsAt, endsAt: x.wasEndsAt };
      return {
        id: str(x.id),
        roleId: str(x.roleId),
        state: (["open", "member", "worker", "unavailable", "withdrawn"].includes(str(x.state)) ? x.state : "open") as RequestSlot["state"],
        companyState: strOrNull(x.companyState),
        kind: x.kind === "employee" || x.kind === "worker" ? x.kind : null,
        crewMemberId: strOrNull(x.crewMemberId),
        name: strOrNull(x.name),
        bookingId: strOrNull(x.bookingId),
        bookingState: strOrNull(x.bookingState),
        bookingStartsOn: strOrNull(x.bookingStartsOn),
        bookingEndsOn: strOrNull(x.bookingEndsOn),
        workerState: x.workerState === "pending" || x.workerState === "awaiting_times" || x.workerState === "accepted" ? x.workerState : null,
        message: strOrNull(x.message),
        lastBookingId: strOrNull(x.lastBookingId),
        lastName: strOrNull(x.lastName),
        lastReason:
          x.lastReason === "declined" || x.lastReason === "times" || x.lastReason === "withdrew" || x.lastReason === "returned" ? x.lastReason : null,
        preferred: preferredFrom(x.preferred),
        returnNote: strOrNull(x.returnNote),
        returnedName: strOrNull(x.returnedName),
        rateCents: typeof x.rateCents === "number" ? x.rateCents : null,
        rateUnit: x.rateUnit === "hour" || x.rateUnit === "day" ? x.rateUnit : null,
        hoursPerDay: typeof x.hoursPerDay === "number" ? x.hoursPerDay : x.hoursPerDay == null ? null : Number(x.hoursPerDay),
        missing: typeof x.missing === "boolean" ? x.missing : null,
        clash: clashFrom(x.clash),
      };
    });
    return {
      id: str(s.id),
      day: str(s.day),
      name: str(s.name),
      startsAt: str(s.startsAt),
      endsAt: str(s.endsAt),
      started: s.started === true,
      removed: s.removed === true,
      slots,
      available: arr(s.available).map((a) => ({ roleId: str(a.roleId), free: num(a.free), total: num(a.total) })),
    };
  });
  return {
    id: str(d.id),
    clientOrgId: str(d.clientOrgId),
    clientName: str(d.clientName),
    project: { id: str(p.id), name: str(p.name), city: strOrNull(p.city), startsOn: strOrNull(p.startsOn), endsOn: strOrNull(p.endsOn) },
    sentByName: str(d.sentByName),
    sentAt: str(d.sentAt),
    word: asWord(d.word),
    message: strOrNull(d.message),
    namesAsked: d.namesAsked === true,
    open: d.open === true,
    declinedAt: strOrNull(d.declinedAt),
    declinedByName: strOrNull(d.declinedByName),
    declineMessage: strOrNull(d.declineMessage),
    cancelledAt: strOrNull(d.cancelledAt),
    cancelledByName: strOrNull(d.cancelledByName),
    agreement: agreement ? { id: str(agreement.id), surcharges: (agreement.surcharges ?? {}) as SurchargeColumns } : null,
    roles: arr(d.roles).map((r) => ({
      roleId: str(r.roleId),
      name: str(r.name),
      clientWorkRoleId: strOrNull(r.clientWorkRoleId),
      certificates: arr(r.certificates).map((c) => ({ typeKey: str(c.typeKey), customName: strOrNull(c.customName) })) as RoleCertificate[],
      yourRoleId: strOrNull(r.yourRoleId),
      linked: r.linked === true,
    })),
    shifts,
    was,
    inquiryId: strOrNull(d.inquiryId),
    closed: d.closed === true,
    closedAt: strOrNull(d.closedAt),
    feedbackBy: strOrNull(d.feedbackBy),
  };
}

function preferredFrom(v: unknown): Preferred | null {
  if (!v || typeof v !== "object") return null;
  const p = v as Raw;
  return {
    crewMemberId: str(p.crewMemberId),
    name: str(p.name),
    kind: p.kind === "worker" ? "worker" : "employee",
    inCrew: p.inCrew === true,
    shared: p.shared === true,
    answer: p.answer === "can" || p.answer === "busy" ? p.answer : "unknown",
  };
}

/** Opening J12 marks a new request Bekeken (view_crew_request) and gives the detail. */
export async function fetchRequest(requestId: string): Promise<RequestDetail> {
  const { data, error } = await client().rpc("view_crew_request", { p_request: requestId });
  if (error) throw error;
  const detail = detailFrom(data);
  if (!detail) throw new Error("not_found");
  return detail;
}

/** The detail without marking it Bekeken: for the names in Wat op je wacht of J11. */
export async function fetchRequestDetail(requestId: string): Promise<RequestDetail> {
  const { data, error } = await client().rpc("crew_request_detail", { p_request: requestId });
  if (error) throw error;
  const detail = detailFrom(data);
  if (!detail) throw new Error("not_found");
  return detail;
}

/** The slots that still count: not withdrawn, on a shift that was not removed. */
export const liveSlots = (d: RequestDetail) => d.shifts.filter((s) => !s.removed).flatMap((s) => s.slots.filter((x) => x.state !== "withdrawn").map((x) => ({ shift: s, slot: x })));

/** Ingevuld: a name in service, a zzp'er who accepted, or Niet te leveren (crew_requests_for_supplier). */
export function progress(d: RequestDetail): { filled: number; total: number } {
  const live = liveSlots(d);
  const filled = live.filter(({ slot }) => slot.state === "member" || slot.state === "unavailable" || (slot.state === "worker" && slot.workerState === "accepted")).length;
  return { filled, total: live.length };
}

/** A slot the supplier can still fill: open, on a shift that has not started, of a request that is not closed. */
export const fillable = (d: RequestDetail, shift: RequestShift, slot: RequestSlot) =>
  d.open && !d.closed && d.word !== "declined" && d.word !== "cancelled" && !shift.started && !shift.removed && slot.state === "open";

/** An open place with a preference of the company that can be confirmed: still in the crew of the supplier (J12 5, U.6). */
export const confirmable = (d: RequestDetail, shift: RequestShift, slot: RequestSlot) =>
  fillable(d, shift, slot) && slot.preferred !== null && slot.preferred.inCrew;

/**
 * Alle voorkeuren bevestigen (J12 5): per crew member his places with a preference that he can take. A preference that
 * is busy on its shift, or no longer in the crew, stays; the supplier chooses those himself.
 */
export function preferenceGroups(d: RequestDetail): Array<{ crewMemberId: string; name: string; kind: "employee" | "worker"; slotIds: string[] }> {
  const groups = new Map<string, { crewMemberId: string; name: string; kind: "employee" | "worker"; slotIds: string[] }>();
  for (const { shift, slot } of liveSlots(d)) {
    if (!confirmable(d, shift, slot) || slot.preferred!.answer === "busy") continue;
    const p = slot.preferred!;
    const group = groups.get(p.crewMemberId) ?? { crewMemberId: p.crewMemberId, name: p.name, kind: p.kind, slotIds: [] };
    group.slotIds.push(slot.id);
    groups.set(p.crewMemberId, group);
  }
  return [...groups.values()];
}

/** The places the company sent a name back from, still open (J12 2, U.6). */
export const returnedSlots = (d: RequestDetail) =>
  liveSlots(d).filter(({ shift, slot }) => slot.state === "open" && slot.lastReason === "returned" && fillable(d, shift, slot));

/** A zzp'er stands on it with a job that runs: sent or accepted (P.13b). */
export const workerHolds = (slot: Pick<RequestSlot, "state" | "bookingId" | "bookingState">) =>
  slot.state === "worker" && slot.bookingId !== null && (slot.bookingState === "sent" || slot.bookingState === "accepted");

/**
 * Someone stands on it and the shift has not started: he can be replaced, or the slot put on Niet te leveren. Someone in
 * service comes off with a notification; a zzp'er's job loses the shift, and on his last shift the job is cancelled.
 */
export const replaceable = (d: RequestDetail, shift: RequestShift, slot: RequestSlot) =>
  d.open && d.word !== "declined" && d.word !== "cancelled" && !shift.started && !shift.removed && (slot.state === "member" || workerHolds(slot));

/** Every slot of the request, withdrawn ones too: a withdrawn slot stays on the job of a zzp'er until the supplier acts. */
const allSlots = (d: RequestDetail) => d.shifts.flatMap((s) => s.slots.map((x) => ({ shift: s, slot: x })));

/**
 * Whether these slots are the last of his job: then taking them off is cancelling the job (J12 4, unassign_crew_slot
 * gives last_shift). The database decides; this only picks the words before asking.
 */
export const lastOfJob = (d: RequestDetail, bookingId: string, slotIds: string[]) =>
  allSlots(d).every(({ slot }) => slot.bookingId !== bookingId || slotIds.includes(slot.id));

/** Bekijk plek (J12 2): the company withdrew a slot with a zzp'er on it whose job still runs. */
export const withdrawnWithWorker = (d: RequestDetail) =>
  allSlots(d).filter(({ shift, slot }) => !shift.removed && slot.state === "withdrawn" && slot.bookingId !== null && (slot.bookingState === "sent" || slot.bookingState === "accepted"));

export interface ReopenedByWorker {
  bookingId: string;
  name: string;
  slotIds: string[];
  /** declined: his job or shifts of it; times: the new times of one shift (shiftName); withdrew: Ik kan toch niet. */
  reason: "declined" | "times" | "withdrew";
  /** Declined: another slot of the request still points at that job. */
  part: boolean;
  shiftName?: string;
}

/**
 * Iemand anders kiezen (J12 2): the slots that opened again because of a zzp'er, per job and why. The database keeps
 * that only while the slot is open, and not when the supplier cancelled the job himself. A no on new times is per
 * shift; declining or withdrawing is per job.
 */
export function declinedByWorker(d: RequestDetail): ReopenedByWorker[] {
  const groups = new Map<string, ReopenedByWorker>();
  for (const { shift, slot } of allSlots(d)) {
    if (!slot.lastBookingId || !fillable(d, shift, slot) || slot.lastReason === "returned") continue;
    const reason = slot.lastReason ?? "declined";
    const key = reason === "times" ? `${slot.lastBookingId}-${slot.id}` : `${slot.lastBookingId}-${reason}`;
    const group = groups.get(key) ?? {
      bookingId: slot.lastBookingId,
      name: slot.lastName ?? "",
      slotIds: [],
      reason,
      part: false,
      ...(reason === "times" ? { shiftName: shift.name } : {}),
    };
    group.slotIds.push(slot.id);
    groups.set(key, group);
  }
  for (const group of groups.values())
    group.part = group.reason === "declined" && allSlots(d).some(({ slot }) => slot.bookingId === group.bookingId && (slot.state === "worker" || slot.state === "withdrawn"));
  return [...groups.values()];
}

/**
 * Uitnodigen for a zzp'er who already has a job under this request that runs: the slots go on that job (assign-crew-member
 * with the job), not on a second job with a second dossier. Only when the chosen days are within his job.
 */
export function runningJobOf(d: RequestDetail, crewMemberId: string, slotIds: string[]): string | null {
  const days = allSlots(d).filter(({ slot }) => slotIds.includes(slot.id)).map(({ shift }) => shift.day);
  const holding = allSlots(d).find(({ slot }) => slot.crewMemberId === crewMemberId && slot.state === "worker" && workerHolds(slot));
  const job = holding?.slot;
  if (!job?.bookingId || !job.bookingStartsOn || !job.bookingEndsOn) return null;
  return days.every((day) => day >= job.bookingStartsOn! && day <= job.bookingEndsOn!) ? job.bookingId : null;
}

/** The days of the request, for Bekijk beschikbaarheid (J15 on ?van=&tot=). */
export function requestDays(d: RequestDetail): { from: string; to: string } | null {
  const days = d.shifts.filter((s) => !s.removed).map((s) => s.day).sort();
  return days.length > 0 ? { from: days[0]!, to: days.at(-1)! } : null;
}

/** With last_shift the function names the jobs of a zzp'er to cancel first; otherwise none. */
export const lastShiftJobs = (error: FunctionError): string[] | null =>
  (error.reason ?? error.code) === "last_shift" && (error.bookingIds ?? []).length > 0 ? (error.bookingIds ?? []) : null;

// ------------------------------------------------------------------ the Wie panel

export type Answer = "can" | "busy" | "unknown";

export interface Candidate {
  id: string;
  kind: "employee" | "worker";
  name: string;
  businessName: string | null;
  invited: boolean;
  roles: Array<{ id: string; name: string }>;
  hasRole: boolean;
  certificates: { shared: false } | { shared: true; missing: string[]; expiring: string[] };
  availability: Array<{ shiftId: string; answer: Answer; clash: RequestSlot["clash"] }>;
  /** The company pointed him out on one of the chosen places (U.6). */
  preferred: boolean;
  /** The company sent him back from one of the chosen places (U.6). */
  returned: boolean;
}

export function candidatesFrom(raw: unknown): Candidate[] {
  return arr(raw).map((c) => {
    const certs = (c.certificates ?? {}) as Raw;
    return {
      id: str(c.id),
      kind: c.kind === "worker" ? "worker" : "employee",
      name: str(c.name),
      businessName: strOrNull(c.businessName),
      invited: c.invited === true,
      roles: arr(c.roles).map((r) => ({ id: str(r.id), name: str(r.name) })),
      hasRole: c.hasRole === true,
      certificates:
        certs.shared === true
          ? { shared: true, missing: (Array.isArray(certs.missing) ? certs.missing : []).map(String), expiring: (Array.isArray(certs.expiring) ? certs.expiring : []).map(String) }
          : { shared: false },
      availability: arr(c.availability).map((a) => ({
        shiftId: str(a.shiftId),
        answer: a.answer === "can" || a.answer === "busy" ? a.answer : "unknown",
        clash: clashFrom(a.clash),
      })),
      preferred: c.preferred === true,
      returned: c.returned === true,
    };
  });
}

export async function fetchCandidates(requestId: string, slotIds: string[]): Promise<Candidate[]> {
  const { data, error } = await client().rpc("crew_candidates", { p_request: requestId, p_slots: slotIds });
  if (error) throw error;
  if (data === null) throw new Error("not_found");
  return candidatesFrom(data);
}

export interface WhoFilters {
  search: string;
  role: boolean;
  free: boolean;
  certificates: boolean;
}

/**
 * The filters of Wie (J12 4). Kan op deze shifts: nothing in the way on any chosen shift; someone in service without
 * an own agenda is Onbekend and stays in the list, because Kordis cannot know (ARCHITECTUUR 3.108). Certificaten in
 * orde: he shares and misses none. On name; Kordis puts nobody first.
 */
export function filterCandidates(list: Candidate[], f: WhoFilters): Candidate[] {
  const q = f.search.trim().toLocaleLowerCase("nl");
  return list
    .filter((c) => q === "" || c.name.toLocaleLowerCase("nl").includes(q))
    .filter((c) => !f.role || c.hasRole)
    .filter((c) => !f.free || c.availability.every((a) => a.answer !== "busy"))
    .filter((c) => !f.certificates || (c.certificates.shared && c.certificates.missing.length === 0))
    .sort((a, b) => a.name.localeCompare(b.name, "nl"));
}

// ------------------------------------------------------------------ the writes (edge functions)

/** Inplannen: someone in service on the chosen slots, directly; also Vervangen and Vervanger kiezen. */
export function assignCrewMember(slotIds: string[], crewMemberId: string, bookingId?: string): Promise<FunctionResult<{ assigned?: number }>> {
  return callWithSession("assign-crew-member", bookingId ? { slotIds, crewMemberId, bookingId } : { slotIds, crewMemberId });
}

/** Someone comes off his slots; they open again at the supplier. */
export function unassignCrewSlots(slotIds: string[]): Promise<FunctionResult<unknown>> {
  // For a zzp'er his job loses the shifts, with shift_removed to him; on his last shift: last_shift with bookingIds.
  return callWithSession("unassign-crew-slot", { slotIds });
}

/** Niet te leveren for the chosen slots, or with no slots the rest (De rest kan ik niet leveren). */
export function declineCrewSlots(requestId: string, slotIds: string[] | null, message: string): Promise<FunctionResult<{ declined?: number }>> {
  const text = message.trim();
  return callWithSession("decline-crew-slots", { requestId, ...(slotIds ? { slotIds } : {}), ...(text ? { message: text } : {}) });
}

/** Aanvraag afwijzen, only while nobody stands on a slot. */
export function declineCrewRequest(requestId: string, message: string): Promise<FunctionResult<unknown>> {
  const text = message.trim();
  return callWithSession("decline-crew-request", { requestId, ...(text ? { message: text } : {}) });
}

/** Akkoord with a changed shift: someone in service gets the new times. */
export function respondToShiftChange(requestId: string, shiftId: string): Promise<FunctionResult<unknown>> {
  return callWithSession("respond-to-crew-shift-change", { requestId, shiftId });
}

/** Which role of the supplier goes with a role of the company: kept for the next request (crew_role_links). */
export function setRoleLink(supplierOrgId: string, clientRoleId: string, ownRoleId: string): Promise<FunctionResult<unknown>> {
  return callWithSession("set-crew-role-link", { supplierOrgId, clientRoleId, ownRoleId });
}

/** What a failed write of J11 to J14 says. The code of the database comes through as the reason. */
export function requestFailure(error: FunctionError): TextKey {
  const reason = error.reason ?? error.code;
  switch (reason) {
    case "started":
      return "crewRequests.slot.started";
    case "not_empty":
      return "crewRequests.decline.blocked";
    case "closed":
    case "locked":
    case "supplier_closed":
      return "crewRequests.blocked.off";
    case "exists":
      return "crew.add.exists";
    case "today":
    case "rate_limited":
      return typeof error.minutes === "number" && error.minutes > 0 ? "common.error.generic" : "status.step.remindLimit";
    case "invalid":
    case "invalid_input":
    case "not_open":
    case "wrong_state":
      return "common.state.failed.body";
    default:
      return "common.error.generic";
  }
}

/** The query keys of J11 to J14. */
export const crewSupplyKeys = {
  requests: (orgId: string | null) => ["crewRequests", orgId] as const,
  request: (requestId: string | null) => ["crewRequest", requestId] as const,
  requestNames: (requestId: string) => ["crewRequest", requestId, "names"] as const,
  candidates: (requestId: string, slotIds: string[]) => ["crewCandidates", requestId, [...slotIds].sort().join(",")] as const,
  list: (orgId: string | null) => ["crewList", orgId] as const,
  member: (crewMemberId: string | null) => ["crewMember", crewMemberId] as const,
  availability: (orgId: string | null, from: string) => ["crewAvailability", orgId, from] as const,
};

/** Persoon inhuren on a phone (/aanvragen/:id/inhuren): the chosen slots and the crewlid go in the address. */
export const crewHireHref = (requestId: string, slotIds: string[], crewMemberId: string) =>
  `${href("crewRequestHire", { id: requestId })}?${new URLSearchParams({ plekken: slotIds.join(","), crewlid: crewMemberId }).toString()}`;

/** Bekijk beschikbaarheid: J15 on the days of the request (?van=&tot=), with the way back to it (?aanvraag=). */
export const availabilityHref = (d: RequestDetail) => {
  const days = requestDays(d);
  const params = new URLSearchParams(days ? { van: days.from, tot: days.to, aanvraag: d.id } : { aanvraag: d.id });
  return `${href("crewAvailability")}?${params.toString()}`;
};

/** The zzp'er of a job on the request, for the words of cancelling it. */
export const nameOfJob = (d: RequestDetail, bookingIds: string[]) =>
  d.shifts.flatMap((s) => s.slots).find((x) => x.bookingId !== null && bookingIds.includes(x.bookingId))?.name ?? "";
