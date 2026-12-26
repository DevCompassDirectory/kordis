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
  workerState: "pending" | "awaiting_times" | "accepted" | null;
  /** The message with Niet te leveren. */
  message: string | null;
  lastBookingId: string | null;
  lastName: string | null;
  rateCents: number | null;
  rateUnit: "hour" | "day" | null;
  hoursPerDay: number | null;
  /** Only when the supplier may read his passport. */
  missing: boolean | null;
  clash: { kind: "busy" } | { kind: "own_project"; projectId: string; projectName: string } | null;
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
        workerState: x.workerState === "pending" || x.workerState === "awaiting_times" || x.workerState === "accepted" ? x.workerState : null,
        message: strOrNull(x.message),
        lastBookingId: strOrNull(x.lastBookingId),
        lastName: strOrNull(x.lastName),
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
  d.open && d.word !== "declined" && d.word !== "cancelled" && !shift.started && !shift.removed && slot.state === "open";

/** Someone in service stands on it and the shift has not started: he can be replaced. */
export const replaceable = (d: RequestDetail, shift: RequestShift, slot: RequestSlot) =>
  d.open && d.word !== "declined" && d.word !== "cancelled" && !shift.started && !shift.removed && slot.state === "member";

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
export function assignCrewMember(slotIds: string[], crewMemberId: string): Promise<FunctionResult<{ assigned?: number }>> {
  return callWithSession("assign-crew-member", { slotIds, crewMemberId });
}

/** Someone comes off his slots; they open again at the supplier. */
export function unassignCrewSlots(slotIds: string[]): Promise<FunctionResult<unknown>> {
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
