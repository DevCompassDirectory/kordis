// Inhuur (J2, BOUWPLAN P.9, ARCHITECTUUR 3.100): who goes on the places of a project. Read with project_planning
// (the places) and team_candidates (who can go on them, 0076); changed only through the edge functions
// plan-member, clear-assignment, confirm-planning, set-assignment-role, add-booking-shifts and send-booking-invite,
// which notify and mail. Kordis puts nobody on top and fills nothing by itself (J2 8): the lists are by name.
import { callWithSession } from "~/core/auth/session";
import type { FunctionResult } from "~/core/data/callFunction";
import { getSupabase } from "~/core/data/supabase";
import { type SlotState, slotCount, slotState } from "~/core/status/slot";
import type { ProjectInquiries } from "~/modules/inquiries";
import {
  type Planning,
  type PlanningShift,
  shiftCount,
} from "~/modules/projects/planning";

/** One place to fill: one person on one shift in one role. */
export interface Slot {
  shiftId: string;
  roleId: string;
}

export const slotKey = (s: Slot) => `${s.shiftId}|${s.roleId}`;
export const slotFromKey = (key: string): Slot => {
  const [shiftId = "", roleId = ""] = key.split("|");
  return { shiftId, roleId };
};

/** Someone on a place, as project_planning gives it, with what J2 shows at his name. */
export interface TeamPerson {
  id: string;
  kind: "employee" | "booking" | "crew";
  roleId: string;
  state: string | null;
  name: string | null;
  bookingId: string | null;
  memberId: string | null;
  /** Someone a zzp'er took along (P.23): the name of that zzp'er. */
  via?: string | null;
  startsAt: string | null;
  endsAt: string | null;
  missing: boolean | null;
  /** Not confirmed until his dossier is afgerond (P.24, ARCHITECTUUR 3.134). */
  waitingDossier?: boolean;
  clash:
    | { kind: "own_project"; projectId: string; projectName: string }
    | { kind: "busy" }
    | null;
}

export function teamPeople(shift: PlanningShift): TeamPerson[] {
  return shift.people as unknown as TeamPerson[];
}

/** The word for a place of a person, or null when it holds nothing. */
export function personSlot(p: TeamPerson): SlotState | null {
  return slotState({ kind: p.kind, state: p.state });
}

/** Whether a place still has room: the open places of a role on a shift. */
export function openPlaces(shift: PlanningShift, roleId: string): number {
  const need = shift.needs.find((n) => n.roleId === roleId);
  if (!need) return 0;
  const counted = shiftCount({ ...shift, needs: [need] });
  return counted.open;
}

/** The open places of a role on a day, one per shift: Alle open plekken van {role} op deze dag. */
export function slotsOfRoleOnDay(
  planning: Planning,
  day: string,
  roleId: string,
): Slot[] {
  return planning.shifts
    .filter((s) => s.day === day && openPlaces(s, roleId) > 0)
    .map((s) => ({ shiftId: s.id, roleId }));
}

/** The same place on all days: the shifts with the same name and an open place for the role. */
export function slotsOnAllDays(
  planning: Planning,
  shiftId: string,
  roleId: string,
): Slot[] {
  const name = planning.shifts.find((s) => s.id === shiftId)?.name ?? "";
  return planning.shifts
    .filter((s) => s.name === name && openPlaces(s, roleId) > 0)
    .map((s) => ({ shiftId: s.id, roleId }));
}

/** What waits in Inhuur from the inquiry per shift (J2 3, P.11): a concept, and the yes answers still to decide. */
export type InquiryWaiting =
  | { kind: "draft"; id: string }
  | { kind: "answers"; id: string; count: number };

export function inquiryWaiting(
  data: ProjectInquiries | undefined,
): InquiryWaiting[] {
  if (!data) return [];
  return [
    ...data.drafts.map((d) => ({ kind: "draft" as const, id: d.id })),
    ...data.sent
      .filter((s) => s.waiting > 0)
      .map((s) => ({ kind: "answers" as const, id: s.id, count: s.waiting })),
  ];
}

/** Which panel ?uitvraag= opens: nieuw makes one, a concept goes on, a sent one shows its answers (E13 10, E15 10). */
export type InquiryOpen =
  | { kind: "new" }
  | { kind: "draft"; id: string }
  | { kind: "answers"; id: string };

export function inquiryFromAddress(
  word: string | null,
  data: ProjectInquiries | undefined,
): InquiryOpen | null {
  if (!word) return null;
  if (word === "nieuw") return { kind: "new" };
  // Wait for the list: only then is it known whether it is a concept.
  if (!data) return null;
  return data.drafts.some((d) => d.id === word)
    ? { kind: "draft", id: word }
    : { kind: "answers", id: word };
}

/** Rows that wait for an answer on new times, on a shift that has not begun (J2 3, Wat op je wacht). */
export function waitingOnTimes(
  planning: Planning,
  now: Date = new Date(),
): Array<{ person: TeamPerson; shift: PlanningShift }> {
  const out: Array<{ person: TeamPerson; shift: PlanningShift }> = [];
  for (const shift of planning.shifts) {
    if (new Date(shift.startsAt) <= now) continue;
    for (const person of teamPeople(shift)) {
      if (
        person.kind === "booking" &&
        person.state === "awaiting_times" &&
        person.bookingId
      )
        out.push({ person, shift });
    }
  }
  return out;
}

/** A changed shift that began without his answer: the old times hold, the planner keeps or clears (J2 3). */
export function waitingNoAnswer(
  planning: Planning,
  now: Date = new Date(),
): Array<{ person: TeamPerson; shift: PlanningShift }> {
  const out: Array<{ person: TeamPerson; shift: PlanningShift }> = [];
  for (const shift of planning.shifts) {
    if (new Date(shift.startsAt) > now) continue;
    for (const person of teamPeople(shift))
      if (person.kind === "booking" && person.state === "awaiting_times")
        out.push({ person, shift });
  }
  return out;
}

/** Someone signed off a shift still to come, and his role there has a place open (team.waiting.signedOff). */
export function waitingSignedOff(
  planning: Planning,
  now: Date = new Date(),
): Array<{ person: TeamPerson; shift: PlanningShift }> {
  const out: Array<{ person: TeamPerson; shift: PlanningShift }> = [];
  for (const shift of planning.shifts) {
    if (new Date(shift.startsAt) <= now) continue;
    for (const person of teamPeople(shift)) {
      if (person.state !== "signed_off" || person.kind === "crew") continue;
      const need = shift.needs.find((n) => n.roleId === person.roleId);
      if (!need) continue;
      const open = slotCount(
        need.count,
        shift.people
          .filter((p) => p.roleId === need.roleId)
          .map((p) => slotState(p)),
        need.inquired,
      ).open;
      if (open > 0) out.push({ person, shift });
    }
  }
  return out;
}

export interface WorkerProposalLine {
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

/** A proposal of a zzp'er on days and times (Bekijk voorstel), from worker_proposals (0079). */
export interface WorkerProposal {
  bookingId: string;
  name: string;
  proposal: { id: string; createdAt: string; lines: WorkerProposalLine[] };
}

export async function fetchWorkerProposals(
  projectId: string,
): Promise<WorkerProposal[]> {
  const client = getSupabase();
  if (!client) throw new Error("Supabase is not configured");
  const { data, error } = await client.rpc(
    "worker_proposals" as never,
    { p_project: projectId } as never,
  );
  if (error) throw error;
  return Array.isArray(data) ? (data as unknown as WorkerProposal[]) : [];
}

/** Akkoord or Afwijzen on his proposal; Plek houden on a shift that began without an answer (answer-shifts). */
export function respondToTimes(
  proposalId: string,
  accept: boolean,
): Promise<FunctionResult<{ mailed: number }>> {
  return callWithSession("answer-shifts", {
    action: "respond",
    proposalId,
    accept,
  });
}

/** Ander voorstel: other times of the company on the shifts of his proposal (answer-shifts, counter_shift_proposal). */
export function counterTimes(
  proposalId: string,
  lines: Array<{
    shiftId: string;
    kind: "times";
    starts: string;
    ends: string;
  }>,
): Promise<FunctionResult<{ mailed: number }>> {
  return callWithSession("answer-shifts", {
    action: "counter",
    proposalId,
    lines,
  });
}

export function keepAssignment(
  assignmentId: string,
): Promise<FunctionResult<{ mailed: number }>> {
  return callWithSession("answer-shifts", { action: "keep", assignmentId });
}

/** The people of the project as rows of the grid, by name; a person once, whatever his shifts (J2 3). */
export interface GridRow {
  key: string;
  name: string;
  cells: Map<string, Array<{ shift: PlanningShift; person: TeamPerson }>>;
}

/**
 * Crew of a supplier is a row per name within its request (J2 3, D10): the company has no other key for him, and a
 * place still on Aangevraagd has no name and no row.
 */
export function gridRows(planning: Planning, crew?: CrewRequests): GridRow[] {
  const rows = new Map<string, GridRow>();
  for (const shift of planning.shifts) {
    for (const person of teamPeople(shift)) {
      if (personSlot(person) === null) continue;
      if (person.kind === "crew" && person.name === null) continue;
      const key =
        person.kind === "crew"
          ? `crew|${crew?.slots.find((s) => s.assignmentId === person.id)?.requestId ?? ""}|${person.name}`
          : (person.memberId ?? person.bookingId ?? person.id);
      const row = rows.get(key) ?? {
        key,
        name: person.name ?? "",
        cells: new Map(),
      };
      const cell = row.cells.get(shift.day) ?? [];
      cell.push({ shift, person });
      row.cells.set(shift.day, cell);
      rows.set(key, row);
    }
  }
  return [...rows.values()].sort((a, b) => a.name.localeCompare(b.name, "nl"));
}

/** Overzicht (J3): per day and role what is needed against who stands, with the clashes. */
export interface OverviewRow {
  day: string;
  roleId: string;
  needed: number;
  planned: number;
  clashes: number;
}

export function overviewRows(planning: Planning): OverviewRow[] {
  const rows = new Map<string, OverviewRow>();
  for (const shift of planning.shifts) {
    for (const need of shift.needs) {
      const key = `${shift.day}|${need.roleId}`;
      const row = rows.get(key) ?? {
        day: shift.day,
        roleId: need.roleId,
        needed: 0,
        planned: 0,
        clashes: 0,
      };
      const people = teamPeople(shift).filter((p) => p.roleId === need.roleId);
      const counted = shiftCount({ ...shift, needs: [need] });
      row.needed += need.count;
      row.planned += counted.filled + counted.over;
      row.clashes += people.filter(
        (p) => p.clash !== null && p.kind !== "crew",
      ).length;
      rows.set(key, row);
    }
  }
  return [...rows.values()].sort((a, b) =>
    a.day === b.day ? 0 : a.day < b.day ? -1 : 1,
  );
}

// ---------------------------------------------------------------- who can go on the places (the panel Wie)

export type Availability = "can" | "busy" | "unknown";
export type CertificateState = "ok" | "missing" | "not_shared";

export interface StaffCandidate {
  memberId: string;
  profileId: string;
  name: string;
  roles: string[];
  hasRole: boolean;
  certificates: CertificateState;
  availability: Availability;
}

export interface NetworkCandidate {
  connectionId: string;
  profileId: string;
  name: string;
  businessName: string | null;
  certificates: CertificateState;
  availability: Availability;
  job: { id: string; state: "draft" | "sent" | "accepted" } | null;
}

export interface Candidates {
  staff: StaffCandidate[];
  network: NetworkCandidate[];
}

export async function fetchCandidates(
  projectId: string,
  slots: Slot[],
): Promise<Candidates | null> {
  const client = getSupabase();
  if (!client) throw new Error("Supabase is not configured");
  const { data, error } = await client.rpc("team_candidates", {
    p_project: projectId,
    p_shifts: [...new Set(slots.map((s) => s.shiftId))],
    p_roles: [...new Set(slots.map((s) => s.roleId))],
  });
  if (error) throw error;
  return (data as unknown as Candidates | null) ?? null;
}

export interface CandidateFilters {
  search: string;
  role: boolean;
  free: boolean;
  certificates: boolean;
}

/** The filters of the panel. The order stays that of the name (J2 4). */
export function filterCandidates<
  T extends {
    name: string;
    availability: Availability;
    certificates: CertificateState;
    hasRole?: boolean;
  },
>(list: T[], f: CandidateFilters): T[] {
  const q = f.search.trim().toLowerCase();
  return list.filter(
    (c) =>
      (q === "" || c.name.toLowerCase().includes(q)) &&
      (!f.role || c.hasRole !== false) &&
      (!f.free || c.availability === "can") &&
      (!f.certificates || c.certificates === "ok"),
  );
}

// ---------------------------------------------------------------- the writes

export function planMember(
  memberId: string,
  slots: Slot[],
): Promise<FunctionResult<{ planned: number; mailed: number }>> {
  return callWithSession("plan-member", { memberId, slots });
}

export function addBookingShifts(
  bookingId: string,
  slots: Slot[],
): Promise<FunctionResult<{ added: number; mailed: number }>> {
  return callWithSession("add-booking-shifts", { bookingId, slots });
}

export function clearAssignment(
  assignmentId: string,
): Promise<FunctionResult<{ mailed: number }>> {
  return callWithSession("clear-assignment", { assignmentId });
}

export function setAssignmentRole(
  assignmentId: string,
  roleId: string,
): Promise<FunctionResult<{ mailed: number }>> {
  return callWithSession("set-assignment-role", { assignmentId, roleId });
}

export function confirmPlanning(
  projectId: string,
): Promise<FunctionResult<{ mailed: number; waitingDossier?: number }>> {
  return callWithSession("confirm-planning", { projectId });
}

// ---------------------------------------------------------------- crew of a supplier (J2, P.13a)
// The company asks a crew supplier for a number of people with a role (Crew aanvragen). Per place it reads only
// the name and whether a required certificate is missing (crew_request_names, 0071 and 0084): never whether
// someone is employed or a zzp'er, never a price between the supplier and his people, never a dossier. A price
// per role is only in the panel Crew aanvragen, for owner and planner (crew_agreement_price). Every write goes
// through an edge function: request-crew, withdraw-crew-slot and withdraw-crew-request.

/** A request of the company at a supplier, as crew_request_names gives it. No price. */
export interface CrewRequest {
  id: string;
  supplierConnectionId: string;
  supplierName: string;
  state: "new" | "viewed" | "assigned" | "declined" | "expired" | "cancelled";
  sentAt: string;
  sentByName: string | null;
  declinedAt: string | null;
  cancelledAt: string | null;
  namesGivenAt: string | null;
  /** How far it is at the supplier (crew_request_word): new, viewed, busy, answered, declined, cancelled, expired. */
  word: string;
}

/** A place of a request: who stands there by name, and whether a required certificate is missing. Nothing more. */
export interface CrewSlot {
  assignmentId: string;
  /** The crew place itself, for Terugsturen (U.7). */
  slotId: string;
  requestId: string;
  shiftId: string;
  roleId: string;
  state: "requested" | "crew" | "crew_change" | "signed_off";
  name: string | null;
  missing: boolean;
}

export interface CrewRequests {
  requests: CrewRequest[];
  slots: CrewSlot[];
}

const noCrew: CrewRequests = { requests: [], slots: [] };

/**
 * The requests and their places of a project. Only the keys the company may see are kept, whatever the database
 * adds later: a place has a name and a mark for a missing certificate, and nothing about its kind or a price.
 */
export async function fetchCrewRequests(
  projectId: string,
): Promise<CrewRequests> {
  const client = getSupabase();
  if (!client) throw new Error("Supabase is not configured");
  const { data, error } = await client.rpc(
    "crew_request_names" as never,
    { p_project: projectId } as never,
  );
  if (error) throw error;
  const raw = data as unknown as {
    requests?: Array<Partial<CrewRequest>>;
    slots?: Array<Partial<CrewSlot>>;
  } | null;
  if (!raw) return noCrew;
  return {
    requests: (raw.requests ?? []).map((r) => ({
      id: r.id ?? "",
      supplierConnectionId: r.supplierConnectionId ?? "",
      supplierName: r.supplierName ?? "",
      state: r.state ?? "new",
      sentAt: r.sentAt ?? "",
      sentByName: r.sentByName ?? null,
      declinedAt: r.declinedAt ?? null,
      cancelledAt: r.cancelledAt ?? null,
      namesGivenAt: r.namesGivenAt ?? null,
      word: r.word ?? r.state ?? "new",
    })),
    slots: (raw.slots ?? []).map((s) => ({
      assignmentId: s.assignmentId ?? "",
      slotId: s.slotId ?? "",
      requestId: s.requestId ?? "",
      shiftId: s.shiftId ?? "",
      roleId: s.roleId ?? "",
      state: s.state ?? "requested",
      name: s.name ?? null,
      missing: s.missing === true,
    })),
  };
}

/** A request that still runs: not declined and not withdrawn. */
export const crewRequestRuns = (r: CrewRequest) =>
  r.state !== "declined" && r.state !== "cancelled";

/** The request a place of crew belongs to, by the id of the assignment. */
export function crewRequestOf(
  crew: CrewRequests | undefined,
  assignmentId: string,
): CrewRequest | null {
  const slot = crew?.slots.find((s) => s.assignmentId === assignmentId);
  return (slot && crew?.requests.find((r) => r.id === slot.requestId)) ?? null;
}

/**
 * Een leverancier heeft namen gegeven (J2 3): a request with names that runs, until the planning is confirmed
 * after the names came. Bekijk namen opens them.
 */
export function waitingCrewNames(
  planning: Planning,
  crew: CrewRequests | undefined,
): CrewRequest[] {
  return (crew?.requests ?? []).filter(
    (r) =>
      crewRequestRuns(r) &&
      r.namesGivenAt !== null &&
      (planning.confirmedAt === null ||
        r.namesGivenAt > planning.confirmedAt) &&
      crew!.slots.some((s) => s.requestId === r.id && s.name !== null),
  );
}

/** Iemand van een leverancier meldde zich af voor een shift die nog komt: no button, the supplier chooses (J2 3). */
export function waitingCrewSignedOff(
  planning: Planning,
  crew: CrewRequests | undefined,
  now: Date = new Date(),
): Array<{ request: CrewRequest; shift: PlanningShift; assignmentId: string }> {
  const out: Array<{
    request: CrewRequest;
    shift: PlanningShift;
    assignmentId: string;
  }> = [];
  for (const shift of planning.shifts) {
    if (new Date(shift.startsAt) <= now) continue;
    for (const person of teamPeople(shift)) {
      if (person.kind !== "crew" || person.state !== "signed_off") continue;
      const request = crewRequestOf(crew, person.id);
      if (request && crewRequestRuns(request))
        out.push({ request, shift, assignmentId: person.id });
    }
  }
  return out;
}

/**
 * A changed shift that the supplier has not answered yet (Wijziging bij de leverancier): one row per request and
 * shift, which waits on the supplier and so does not count (J2 3).
 */
export function waitingCrewChanged(
  planning: Planning,
  crew: CrewRequests | undefined,
  now: Date = new Date(),
): Array<{ request: CrewRequest; shift: PlanningShift }> {
  const out: Array<{ request: CrewRequest; shift: PlanningShift }> = [];
  for (const shift of planning.shifts) {
    if (new Date(shift.startsAt) <= now) continue;
    const seen = new Set<string>();
    for (const person of teamPeople(shift)) {
      if (person.kind !== "crew" || person.state !== "crew_change") continue;
      const request = crewRequestOf(crew, person.id);
      if (!request || !crewRequestRuns(request) || seen.has(request.id))
        continue;
      seen.add(request.id);
      out.push({ request, shift });
    }
  }
  return out;
}

/** A name of crew in Per persoon: his roles and how many shifts, and whether a required certificate is missing. */
export interface CrewPerson {
  key: string;
  requestId: string;
  name: string;
  roleIds: string[];
  shifts: number;
  missing: boolean;
  /** His places, for his panel (J2 3). */
  assignmentIds: string[];
}

/** Crew van een leverancier in Per persoon (J2 3, D10): one group per supplier, the names by name. */
export interface CrewGroup {
  connectionId: string;
  supplierName: string;
  people: CrewPerson[];
}

export function crewGroups(crew: CrewRequests | undefined): CrewGroup[] {
  const groups = new Map<string, CrewGroup>();
  for (const request of crew?.requests ?? []) {
    if (!crewRequestRuns(request)) continue;
    const group = groups.get(request.supplierConnectionId) ?? {
      connectionId: request.supplierConnectionId,
      supplierName: request.supplierName,
      people: [],
    };
    for (const slot of crew!.slots) {
      if (
        slot.requestId !== request.id ||
        slot.name === null ||
        slot.state === "requested"
      )
        continue;
      const key = `${request.id}|${slot.name}`;
      const found = group.people.find((p) => p.key === key);
      if (found) {
        found.shifts += 1;
        found.missing ||= slot.missing;
        found.assignmentIds.push(slot.assignmentId);
        if (!found.roleIds.includes(slot.roleId))
          found.roleIds.push(slot.roleId);
      } else {
        group.people.push({
          key,
          requestId: request.id,
          name: slot.name,
          roleIds: [slot.roleId],
          shifts: 1,
          missing: slot.missing,
          assignmentIds: [slot.assignmentId],
        });
      }
    }
    groups.set(request.supplierConnectionId, group);
  }
  return [...groups.values()]
    .map((g) => ({
      ...g,
      people: g.people.sort((a, b) => a.name.localeCompare(b.name, "nl")),
    }))
    .sort((a, b) => a.supplierName.localeCompare(b.supplierName, "nl"));
}

/** Bekijk namen (J2 4): per name of a request only whether a required certificate is missing. */
export function crewNames(
  crew: CrewRequests | undefined,
  requestId: string,
): Array<{ name: string; missing: boolean }> {
  const names = new Map<string, boolean>();
  for (const slot of crew?.slots ?? []) {
    if (
      slot.requestId !== requestId ||
      slot.name === null ||
      slot.state === "requested"
    )
      continue;
    names.set(slot.name, (names.get(slot.name) ?? false) || slot.missing);
  }
  return [...names.entries()]
    .map(([name, missing]) => ({ name, missing }))
    .sort((a, b) => a.name.localeCompare(b.name, "nl"));
}

/** A crew supplier the company can ask: a relation that is active (supplier_overview, owner and planner). */
export interface CrewSupplier {
  connectionId: string;
  name: string;
}

export async function fetchCrewSuppliers(
  orgId: string,
): Promise<CrewSupplier[]> {
  const client = getSupabase();
  if (!client) throw new Error("Supabase is not configured");
  const { data, error } = await client.rpc(
    "supplier_overview" as never,
    { p_org: orgId } as never,
  );
  if (error) throw error;
  const rows =
    (data as unknown as Array<{
      id: string;
      side: string;
      state: string;
      name: string | null;
    }> | null) ?? [];
  return rows
    .filter((r) => r.side === "hiring_org" && r.state === "active")
    .map((r) => ({ connectionId: r.id, name: r.name ?? "" }))
    .sort((a, b) => a.name.localeCompare(b.name, "nl"));
}

/** The agreed price of a role at a supplier on a day, with the surcharges (crew_agreement_price). Null without one. */
export interface CrewPrice {
  rateCents: number;
  rateUnit: "hour" | "day";
  hoursPerDay: number | null;
  /** The columns surcharge_evening_pct and so on, as crew_agreement_surcharges gives them. */
  surcharges: Record<string, number | string> | null;
}

export async function fetchCrewPrice(
  connectionId: string,
  roleId: string,
  day: string,
): Promise<CrewPrice | null> {
  const client = getSupabase();
  if (!client) throw new Error("Supabase is not configured");
  const { data, error } = await client.rpc(
    "crew_agreement_price" as never,
    { p_connection: connectionId, p_role: roleId, p_day: day } as never,
  );
  if (error) throw error;
  const price = data as unknown as Partial<CrewPrice> | null;
  if (!price || typeof price.rateCents !== "number") return null;
  return {
    rateCents: price.rateCents,
    rateUnit: price.rateUnit === "day" ? "day" : "hour",
    hoursPerDay:
      typeof price.hoursPerDay === "number" ? price.hoursPerDay : null,
    surcharges: price.surcharges ?? null,
  };
}

/** What Crew aanvragen asks: per shift and role a number of people, from the chosen places. */
export interface CrewAsk extends Slot {
  count: number;
}

/** The chosen places as asks: per shift and role all its open places (J2 4, Wat je vraagt). */
export function crewAsks(planning: Planning, slots: Slot[]): CrewAsk[] {
  const out: CrewAsk[] = [];
  for (const slot of slots) {
    const shift = planning.shifts.find((s) => s.id === slot.shiftId);
    const count = shift ? openPlaces(shift, slot.roleId) : 0;
    if (count > 0 && !out.some((a) => slotKey(a) === slotKey(slot)))
      out.push({ ...slot, count });
  }
  return out;
}

export function requestCrew(
  connectionId: string,
  slots: CrewAsk[],
  message: string | null,
): Promise<FunctionResult<{ requestId?: string; mailed: number }>> {
  return callWithSession("request-crew", { connectionId, slots, message });
}

/** Plekken bijvragen in a running request (P.24): the same request, back to Te beantwoorden at the supplier. */
export function addCrewSlots(
  requestId: string,
  slots: CrewAsk[],
): Promise<FunctionResult<{ requestId?: string; slots?: number; mailed: number }>> {
  return callWithSession("add-crew-slots", { requestId, slots });
}

/** The people on a place who wait on an afgerond dossier before they are confirmed, once per person (P.24). */
export function waitingDossierPeople(planning: Planning): TeamPerson[] {
  const seen = new Map<string, TeamPerson>();
  for (const shift of planning.shifts)
    for (const person of teamPeople(shift))
      if (person.waitingDossier && person.bookingId && !seen.has(person.bookingId))
        seen.set(person.bookingId, person);
  return [...seen.values()];
}

export function withdrawCrewSlot(
  assignmentId: string,
): Promise<FunctionResult<{ mailed: number }>> {
  return callWithSession("withdraw-crew-slot", { assignmentId });
}

export function withdrawCrewRequest(
  requestId: string,
): Promise<FunctionResult<{ mailed: number }>> {
  return callWithSession("withdraw-crew-request", { requestId });
}

export const crewRequestsKey = (projectId: string) =>
  ["crewRequests", projectId] as const;
export const crewSuppliersKey = (orgId: string) =>
  ["crewSuppliersForTeam", orgId] as const;

// ---------------------------------------------------------------- Inhuur zoals de proef (D.7b)

/** The places of the project split as Overzicht shows them: who stands, of whom via a supplier, asked and open. */
export interface PlaceBreakdown {
  total: number;
  filled: number;
  accepted: number;
  crew: number;
  asked: number;
  open: number;
}

export function placeBreakdown(planning: Planning): PlaceBreakdown {
  let total = 0;
  let filled = 0;
  let crew = 0;
  let asked = 0;
  let open = 0;
  for (const shift of planning.shifts) {
    for (const need of shift.needs) {
      const count = shiftCount({ ...shift, needs: [need] });
      const placed = count.filled - count.over;
      const crewHere = teamPeople(shift).filter(
        (p) =>
          p.roleId === need.roleId &&
          p.kind === "crew" &&
          (p.state === "crew" || p.state === "crew_change"),
      ).length;
      total += need.count;
      filled += placed;
      crew += Math.min(crewHere, placed);
      asked += count.asked;
      open += count.open;
    }
  }
  return { total, filled, accepted: filled - crew, crew, asked, open };
}

/** How someone comes on a place, the line under his name (J2 3). The company never learns whether crew is employed. */
export function personHow(person: TeamPerson): "employee" | "booking" | "crew" {
  return person.kind;
}

/** A day and a role with open places: one place per shift of that role on that day. Wie kan er nog picks from these. */
export interface OpenDayRole {
  day: string;
  roleId: string;
  slots: Slot[];
}

export function openDayRoles(planning: Planning): OpenDayRole[] {
  const out: OpenDayRole[] = [];
  const days = [...new Set(planning.shifts.map((s) => s.day))].sort();
  for (const day of days) {
    const roles = [
      ...new Set(
        planning.shifts
          .filter((s) => s.day === day)
          .flatMap((s) => s.needs.map((n) => n.roleId)),
      ),
    ];
    for (const roleId of roles) {
      const slots = slotsOfRoleOnDay(planning, day, roleId);
      if (slots.length > 0) out.push({ day, roleId, slots });
    }
  }
  return out;
}

/** Who may be asked for these places: available, and not already on them. */
export function availableCandidates(
  candidates: Candidates | null | undefined,
): Array<StaffCandidate | NetworkCandidate> {
  if (!candidates) return [];
  return [
    ...candidates.staff.filter((p) => p.availability === "can"),
    ...candidates.network.filter(
      (p) => p.availability === "can" && p.job?.state !== "accepted",
    ),
  ];
}
