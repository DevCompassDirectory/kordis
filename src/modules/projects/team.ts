// Inhuur (J2, BOUWPLAN P.9, ARCHITECTUUR 3.100): who goes on the places of a project. Read with project_planning
// (the places) and team_candidates (who can go on them, 0076); changed only through the edge functions
// plan-member, clear-assignment, confirm-planning, set-assignment-role, add-booking-shifts and send-booking-invite,
// which notify and mail. Kordis puts nobody on top and fills nothing by itself (J2 8): the lists are by name.
import { callWithSession } from "~/core/auth/session";
import type { FunctionResult } from "~/core/data/callFunction";
import { getSupabase } from "~/core/data/supabase";
import { type SlotState, slotCount, slotState } from "~/core/status/slot";
import type { ProjectInquiries } from "~/modules/inquiries";
import { type Planning, type PlanningShift, shiftCount } from "~/modules/projects/planning";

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
  startsAt: string | null;
  endsAt: string | null;
  missing: boolean | null;
  clash: { kind: "own_project"; projectId: string; projectName: string } | { kind: "busy" } | null;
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
export function slotsOfRoleOnDay(planning: Planning, day: string, roleId: string): Slot[] {
  return planning.shifts.filter((s) => s.day === day && openPlaces(s, roleId) > 0).map((s) => ({ shiftId: s.id, roleId }));
}

/** The same place on all days: the shifts with the same name and an open place for the role. */
export function slotsOnAllDays(planning: Planning, shiftId: string, roleId: string): Slot[] {
  const name = planning.shifts.find((s) => s.id === shiftId)?.name ?? "";
  return planning.shifts.filter((s) => s.name === name && openPlaces(s, roleId) > 0).map((s) => ({ shiftId: s.id, roleId }));
}

/** What waits in Inhuur from the inquiry per shift (J2 3, P.11): a concept, and the yes answers still to decide. */
export type InquiryWaiting = { kind: "draft"; id: string } | { kind: "answers"; id: string; count: number };

export function inquiryWaiting(data: ProjectInquiries | undefined): InquiryWaiting[] {
  if (!data) return [];
  return [
    ...data.drafts.map((d) => ({ kind: "draft" as const, id: d.id })),
    ...data.sent.filter((s) => s.waiting > 0).map((s) => ({ kind: "answers" as const, id: s.id, count: s.waiting })),
  ];
}

/** Which panel ?uitvraag= opens: nieuw makes one, a concept goes on, a sent one shows its answers (E13 10, E15 10). */
export type InquiryOpen = { kind: "new" } | { kind: "draft"; id: string } | { kind: "answers"; id: string };

export function inquiryFromAddress(word: string | null, data: ProjectInquiries | undefined): InquiryOpen | null {
  if (!word) return null;
  if (word === "nieuw") return { kind: "new" };
  // Wait for the list: only then is it known whether it is a concept.
  if (!data) return null;
  return data.drafts.some((d) => d.id === word) ? { kind: "draft", id: word } : { kind: "answers", id: word };
}

/** Rows that wait for an answer on new times, on a shift that has not begun (J2 3, Wat op je wacht). */
export function waitingOnTimes(planning: Planning, now: Date = new Date()): Array<{ person: TeamPerson; shift: PlanningShift }> {
  const out: Array<{ person: TeamPerson; shift: PlanningShift }> = [];
  for (const shift of planning.shifts) {
    if (new Date(shift.startsAt) <= now) continue;
    for (const person of teamPeople(shift)) {
      if (person.kind === "booking" && person.state === "awaiting_times" && person.bookingId) out.push({ person, shift });
    }
  }
  return out;
}

/** A changed shift that began without his answer: the old times hold, the planner keeps or clears (J2 3). */
export function waitingNoAnswer(planning: Planning, now: Date = new Date()): Array<{ person: TeamPerson; shift: PlanningShift }> {
  const out: Array<{ person: TeamPerson; shift: PlanningShift }> = [];
  for (const shift of planning.shifts) {
    if (new Date(shift.startsAt) > now) continue;
    for (const person of teamPeople(shift)) if (person.kind === "booking" && person.state === "awaiting_times") out.push({ person, shift });
  }
  return out;
}

/** Someone signed off a shift still to come, and his role there has a place open (team.waiting.signedOff). */
export function waitingSignedOff(planning: Planning, now: Date = new Date()): Array<{ person: TeamPerson; shift: PlanningShift }> {
  const out: Array<{ person: TeamPerson; shift: PlanningShift }> = [];
  for (const shift of planning.shifts) {
    if (new Date(shift.startsAt) <= now) continue;
    for (const person of teamPeople(shift)) {
      if (person.state !== "signed_off" || person.kind === "crew") continue;
      const need = shift.needs.find((n) => n.roleId === person.roleId);
      if (!need) continue;
      const open = slotCount(need.count, shift.people.filter((p) => p.roleId === need.roleId).map((p) => slotState(p)), need.inquired).open;
      if (open > 0) out.push({ person, shift });
    }
  }
  return out;
}

export interface WorkerProposalLine {
  shiftId: string;
  name: string;
  day: string;
  kind: "times" | "cannot" | "extra";
  askedStartsAt: string;
  askedEndsAt: string;
  startsAt: string | null;
  endsAt: string | null;
}

/** A proposal of a zzp'er on days and times (Bekijk voorstel), from worker_proposals (0079). */
export interface WorkerProposal {
  bookingId: string;
  name: string;
  proposal: { id: string; createdAt: string; lines: WorkerProposalLine[] };
}

export async function fetchWorkerProposals(projectId: string): Promise<WorkerProposal[]> {
  const client = getSupabase();
  if (!client) throw new Error("Supabase is not configured");
  const { data, error } = await client.rpc("worker_proposals" as never, { p_project: projectId } as never);
  if (error) throw error;
  return Array.isArray(data) ? (data as unknown as WorkerProposal[]) : [];
}

/** Akkoord or Afwijzen on his proposal; Plek houden on a shift that began without an answer (answer-shifts). */
export function respondToTimes(proposalId: string, accept: boolean): Promise<FunctionResult<{ mailed: number }>> {
  return callWithSession("answer-shifts", { action: "respond", proposalId, accept });
}

export function keepAssignment(assignmentId: string): Promise<FunctionResult<{ mailed: number }>> {
  return callWithSession("answer-shifts", { action: "keep", assignmentId });
}

/** The people of the project as rows of the grid, by name; a person once, whatever his shifts (J2 3). */
export interface GridRow {
  key: string;
  name: string;
  cells: Map<string, Array<{ shift: PlanningShift; person: TeamPerson }>>;
}

export function gridRows(planning: Planning): GridRow[] {
  const rows = new Map<string, GridRow>();
  for (const shift of planning.shifts) {
    for (const person of teamPeople(shift)) {
      if (personSlot(person) === null) continue;
      const key = person.memberId ?? person.bookingId ?? person.id;
      const row = rows.get(key) ?? { key, name: person.name ?? "", cells: new Map() };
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
      const row = rows.get(key) ?? { day: shift.day, roleId: need.roleId, needed: 0, planned: 0, clashes: 0 };
      const people = teamPeople(shift).filter((p) => p.roleId === need.roleId);
      const counted = shiftCount({ ...shift, needs: [need] });
      row.needed += need.count;
      row.planned += counted.filled + counted.over;
      row.clashes += people.filter((p) => p.clash !== null && p.kind !== "crew").length;
      rows.set(key, row);
    }
  }
  return [...rows.values()].sort((a, b) => (a.day === b.day ? 0 : a.day < b.day ? -1 : 1));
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

export async function fetchCandidates(projectId: string, slots: Slot[]): Promise<Candidates | null> {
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
export function filterCandidates<T extends { name: string; availability: Availability; certificates: CertificateState; hasRole?: boolean }>(
  list: T[],
  f: CandidateFilters,
): T[] {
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

export function planMember(memberId: string, slots: Slot[]): Promise<FunctionResult<{ planned: number; mailed: number }>> {
  return callWithSession("plan-member", { memberId, slots });
}

export function addBookingShifts(bookingId: string, slots: Slot[]): Promise<FunctionResult<{ added: number; mailed: number }>> {
  return callWithSession("add-booking-shifts", { bookingId, slots });
}

export function clearAssignment(assignmentId: string): Promise<FunctionResult<{ mailed: number }>> {
  return callWithSession("clear-assignment", { assignmentId });
}

export function setAssignmentRole(assignmentId: string, roleId: string): Promise<FunctionResult<{ mailed: number }>> {
  return callWithSession("set-assignment-role", { assignmentId, roleId });
}

export function confirmPlanning(projectId: string): Promise<FunctionResult<{ mailed: number }>> {
  return callWithSession("confirm-planning", { projectId });
}
