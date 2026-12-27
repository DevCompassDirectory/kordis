// The data of the network (E10, E12, F9, D5, ARCHITECTUUR 3.64). Read through network_overview,
// network_person, client_overview and client_detail (0040_network.sql); an invitation goes through
// invite-connection, accepting and declining through accept-connection. Groups are table writes under
// their policies. Never a price, never a phone number of a planner on the side of the zzp'er.
import { accessToken, callWithSession } from "~/core/auth/session";
import { type FunctionResult, callFunction } from "~/core/data/callFunction";
import { getSupabase } from "~/core/data/supabase";

function client() {
  const c = getSupabase();
  if (!c) throw new Error("Supabase is not configured");
  return c;
}

export type ConnectionState = "invited" | "active" | "ended";
export type Side = "hiring_org" | "worker";
export type CertificateStatus = "valid" | "expiring" | "expired" | "no_expiry";

export interface SharedCertificate {
  typeKey: string;
  customName: string | null;
  name: string;
  validUntil: string | null;
  status: CertificateStatus;
}

interface CertificateRow {
  type_key: string;
  custom_name: string | null;
  name: string;
  valid_until: string | null;
  status: CertificateStatus;
}

const certificates = (rows: unknown): SharedCertificate[] =>
  ((rows as CertificateRow[] | null) ?? []).map((c) => ({
    typeKey: c.type_key,
    customName: c.custom_name,
    name: c.type_key === "other" ? (c.custom_name ?? c.name) : c.name,
    validUntil: c.valid_until,
    status: c.status,
  }));

export interface NetworkRow {
  id: string;
  state: ConnectionState;
  initiatedBy: Side;
  personName: string | null;
  businessName: string | null;
  city: string | null;
  inviteEmail: string | null;
  inviteName: string | null;
  sharesPassport: boolean;
  certificates: SharedCertificate[];
  lastJob: string | null;
  groups: string[];
  createdAt: string;
  acceptedAt: string | null;
  endedAt: string | null;
}

/** The name to show: the person once he accepted, otherwise the name or address of the invitation. */
export const rowName = (row: Pick<NetworkRow, "personName" | "inviteName" | "inviteEmail">) =>
  row.personName ?? row.inviteName ?? row.inviteEmail ?? "";

export async function fetchNetwork(orgId: string): Promise<NetworkRow[]> {
  const { data, error } = await client().rpc("network_overview", { p_org: orgId });
  if (error) throw error;
  return (data ?? []).map((r) => ({
    id: r.id,
    state: r.state as ConnectionState,
    initiatedBy: r.initiated_by_side as Side,
    personName: r.person_name,
    businessName: r.business_name,
    city: r.city,
    inviteEmail: r.invite_email,
    inviteName: r.invite_name,
    sharesPassport: r.shares_passport,
    certificates: certificates(r.certificates),
    lastJob: r.last_job,
    groups: r.groups ?? [],
    createdAt: r.created_at,
    acceptedAt: r.accepted_at,
    endedAt: r.ended_at,
  }));
}

export interface Job {
  bookingId: string;
  projectId?: string;
  projectName: string;
  roleName?: string | null;
  startsOn: string;
  endsOn: string;
  state: string;
  dossierId?: string | null;
}

interface JobRow {
  booking_id: string;
  project_id?: string;
  project_name: string;
  role_name?: string | null;
  starts_on: string;
  ends_on: string;
  state: string;
  dossier_id?: string | null;
}

const jobs = (rows: unknown): Job[] =>
  ((rows as JobRow[] | null) ?? []).map((j) => ({
    bookingId: j.booking_id,
    projectId: j.project_id,
    projectName: j.project_name,
    roleName: j.role_name ?? null,
    startsOn: j.starts_on,
    endsOn: j.ends_on,
    state: j.state,
    dossierId: j.dossier_id ?? null,
  }));

export interface Person {
  id: string;
  hiringOrgId: string;
  state: ConnectionState;
  initiatedBy: Side;
  personName: string | null;
  businessName: string | null;
  city: string | null;
  email: string | null;
  phone: string | null;
  inviteEmail: string | null;
  inviteName: string | null;
  createdAt: string;
  acceptedAt: string | null;
  endedAt: string | null;
  endedBy: string | null;
  sharesPassport: boolean;
  certificates: SharedCertificate[];
  insurances: Array<{ kind: string; validUntil: string | null; status: CertificateStatus }>;
  intakeValid: boolean | null;
  groups: string[];
  jobs: Job[];
}

export async function fetchPerson(connectionId: string): Promise<Person | null> {
  const { data, error } = await client().rpc("network_person", { p_connection: connectionId });
  if (error) throw error;
  if (!data) return null;
  const p = data as Record<string, unknown>;
  return {
    id: p.id as string,
    hiringOrgId: p.hiring_org_id as string,
    state: p.state as ConnectionState,
    initiatedBy: p.initiated_by_side as Side,
    personName: (p.person_name as string | null) ?? null,
    businessName: (p.business_name as string | null) ?? null,
    city: (p.city as string | null) ?? null,
    email: (p.email as string | null) ?? null,
    phone: (p.phone as string | null) ?? null,
    inviteEmail: (p.invite_email as string | null) ?? null,
    inviteName: (p.invite_name as string | null) ?? null,
    createdAt: p.created_at as string,
    acceptedAt: (p.accepted_at as string | null) ?? null,
    endedAt: (p.ended_at as string | null) ?? null,
    endedBy: (p.ended_by as string | null) ?? null,
    sharesPassport: Boolean(p.shares_passport),
    certificates: certificates(p.certificates),
    insurances: ((p.insurances as Array<{ kind: string; valid_until: string | null; status: CertificateStatus }> | null) ?? []).map((i) => ({
      kind: i.kind,
      validUntil: i.valid_until,
      status: i.status,
    })),
    intakeValid: (p.intake_valid as boolean | null) ?? null,
    groups: (p.groups as string[] | null) ?? [],
    jobs: jobs(p.jobs),
  };
}

export interface ClientRow {
  id: string;
  state: ConnectionState;
  initiatedBy: Side;
  orgName: string | null;
  city: string | null;
  inviteEmail: string | null;
  sharesPassport: boolean;
  jobs: number;
  createdAt: string;
  acceptedAt: string | null;
  endedAt: string | null;
}

export async function fetchClients(orgId: string): Promise<ClientRow[]> {
  const { data, error } = await client().rpc("client_overview", { p_org: orgId });
  if (error) throw error;
  return (data ?? []).map((r) => ({
    id: r.id,
    state: r.state as ConnectionState,
    initiatedBy: r.initiated_by_side as Side,
    orgName: r.org_name,
    city: r.city,
    inviteEmail: r.invite_email,
    sharesPassport: r.shares_passport,
    jobs: r.jobs,
    createdAt: r.created_at,
    acceptedAt: r.accepted_at,
    endedAt: r.ended_at,
  }));
}

export interface ClientDetail {
  id: string;
  state: ConnectionState;
  orgName: string;
  city: string | null;
  contactName: string | null;
  contactEmail: string | null;
  acceptedAt: string | null;
  endedAt: string | null;
  endedBy: string | null;
  sharesPassport: boolean;
  jobsCount: number;
  jobs: Job[];
  /** His place in the crew of this client, when the client supplies crew (F9, U.6): whether he shares, or it ended. */
  crew: { memberId: string; shared: boolean; ended: boolean } | null;
}

export async function fetchClient(connectionId: string): Promise<ClientDetail | null> {
  const { data, error } = await client().rpc("client_detail", { p_connection: connectionId });
  if (error) throw error;
  if (!data) return null;
  const c = data as Record<string, unknown>;
  return {
    id: c.id as string,
    state: c.state as ConnectionState,
    orgName: (c.org_name as string) ?? "",
    city: (c.city as string | null) ?? null,
    contactName: (c.contact_name as string | null) ?? null,
    contactEmail: (c.contact_email as string | null) ?? null,
    acceptedAt: (c.accepted_at as string | null) ?? null,
    endedAt: (c.ended_at as string | null) ?? null,
    endedBy: (c.ended_by as string | null) ?? null,
    sharesPassport: Boolean(c.shares_passport),
    jobsCount: Number(c.jobs_count ?? 0),
    jobs: jobs(c.jobs),
    crew: crewOf(c.crew),
  };
}

function crewOf(v: unknown): ClientDetail["crew"] {
  if (!v || typeof v !== "object") return null;
  const c = v as Record<string, unknown>;
  return { memberId: String(c.memberId), shared: c.shared === true, ended: c.ended === true };
}

/** In de crew van {orgName} (F9, U.6): he shares his name and availability with the clients of that supplier, or not. */
export function setCrewShare(crewMemberId: string, share: boolean): Promise<FunctionResult<unknown>> {
  return callWithSession("set-crew-share", { crewMemberId, share });
}

export interface Group {
  id: string;
  name: string;
}

export async function fetchGroups(orgId: string): Promise<Group[]> {
  const { data, error } = await client().from("connection_groups").select("id, name").eq("org_id", orgId).order("name");
  if (error) throw error;
  return (data ?? []).map((g) => ({ id: g.id, name: g.name }));
}

/** Gives "exists" for a name the company already has. */
export async function createGroup(orgId: string, name: string): Promise<"ok" | "exists"> {
  const { error } = await client().from("connection_groups").insert({ org_id: orgId, name: name.trim() });
  if (!error) return "ok";
  if (error.code === "23505") return "exists";
  throw error;
}

/** Puts the person in exactly these groups. */
export async function setGroups(connectionId: string, current: string[], next: string[]): Promise<void> {
  const add = next.filter((id) => !current.includes(id));
  const remove = current.filter((id) => !next.includes(id));
  if (add.length > 0) {
    const { error } = await client()
      .from("connection_group_members")
      .insert(add.map((groupId) => ({ group_id: groupId, connection_id: connectionId })));
    if (error) throw error;
  }
  if (remove.length > 0) {
    const { error } = await client().from("connection_group_members").delete().eq("connection_id", connectionId).in("group_id", remove);
    if (error) throw error;
  }
}

export interface InviteInput {
  orgId: string;
  side: Side;
  email: string;
  name?: string;
  /** The first proposal of a standing agreement (ARCHITECTUUR 3.66). */
  terms?: { name: string; effectiveFrom: string; terms: Record<string, unknown> } | { ownTermsId: string };
}

export async function inviteConnection(input: InviteInput): Promise<FunctionResult<{ connectionId: string; email: string }>> {
  return callWithSession("invite-connection", input);
}

export async function remindInvite(connectionId: string): Promise<FunctionResult<{ connectionId: string; email: string }>> {
  return callWithSession("invite-connection", { connectionId });
}

export async function revokeInvite(connectionId: string): Promise<string> {
  const { data, error } = await client().rpc("revoke_connection_invite", { p_connection: connectionId });
  if (error) throw error;
  return data ?? "not_found";
}

export async function endConnection(connectionId: string): Promise<void> {
  const { error } = await client().rpc("end_connection", { target_connection: connectionId });
  if (error) throw error;
}

export async function setPassportSharing(connectionId: string, share: boolean): Promise<void> {
  const { error } = await client().rpc("set_passport_sharing", { target_connection: connectionId, share });
  if (error) throw error;
}

export type IntroStatus = "ok" | "wrong_account" | "no_worker_account" | "no_company" | "connected";

export type IntroViewData =
  | {
      state: "open";
      side: Side;
      email: string;
      orgName: string;
      inviterName: string;
      expiresAt: string;
      hasAccount: boolean;
      status: IntroStatus;
      orgs: Array<{ id: string; name: string }>;
      connectionId: string | null;
      /** The first proposal of a standing agreement, when terms came along (ARCHITECTUUR 3.66). */
      terms?: unknown;
    }
  | { state: "used"; side: Side; usedAt: string }
  | { state: "expired" | "revoked"; side: Side; inviterName?: string | null }
  | { state: "blocked" }
  | { state: "invalid" };

/** With a session the answer also says what this account can do with it. */
export async function viewIntro(token: string): Promise<FunctionResult<IntroViewData>> {
  return callWithSession("get-intro-by-token", { token });
}

export interface AcceptInput {
  token?: string;
  connectionId?: string;
  orgId?: string;
  /** Accepteren en akkoord met deze afspraak (D5). */
  agreeProposalId?: string;
}

export async function acceptConnection(input: AcceptInput): Promise<FunctionResult<{ connectionId: string; side: Side; agreed?: boolean }>> {
  return callWithSession("accept-connection", { action: "accept", ...input });
}

/** With only the token, or in the app with a received invitation. */
export async function declineConnection(input: { token?: string; connectionId?: string }): Promise<FunctionResult<unknown>> {
  return callFunction("accept-connection", { action: "decline", ...input }, { accessToken: input.token ? null : await accessToken() });
}

/** Per day only whether someone can be asked (E10, E12, E14, F5 7). Never a reason, never hours. */
export interface AvailabilityDay {
  day: string;
  isAvailable: boolean;
}

/**
 * The availability of people in the network by their connection, through connection_availability (0062):
 * the same answer as network_availability. At most 500 at once and a year per call.
 */
export async function fetchAvailability(connectionIds: string[], from: string, to: string): Promise<Map<string, AvailabilityDay[]>> {
  const result = new Map<string, AvailabilityDay[]>();
  if (connectionIds.length === 0) return result;
  const { data, error } = await client().rpc("connection_availability", { p_connections: connectionIds, from_day: from, to_day: to });
  if (error) throw error;
  for (const row of data ?? []) {
    const days = result.get(row.connection_id) ?? [];
    days.push({ day: row.day, isAvailable: row.is_available });
    result.set(row.connection_id, days);
  }
  return result;
}

/** Available in a period: free on every day of it (ARCHITECTUUR 3.82). No days is unknown. */
export function availableThroughout(days: AvailabilityDay[] | undefined): boolean | null {
  if (!days || days.length === 0) return null;
  return days.every((d) => d.isAvailable);
}

// ------------------------------------------------------------------ favourites and notes (E10 10, E12 10, P.16)
// A setting without a state: owner and planner write the row of connection_notes straight under its row security
// (DATABASE 15.7). Who changed it last and when, and the trimming of the note, are done by a trigger.

/** The longest note the table takes (DATABASE 15.7). */
export const noteMax = 2000;

export interface NoteMark {
  favourite: boolean;
  hasNote: boolean;
}

/** Per relation of the company whether it is a favourite and has a note, for the list (E10 10). One query. */
export async function fetchNoteMarks(orgId: string): Promise<Map<string, NoteMark>> {
  const { data, error } = await client().from("connection_notes").select("connection_id, is_favourite, note").eq("org_id", orgId);
  if (error) throw error;
  return new Map(
    (data ?? []).map((r) => [r.connection_id, { favourite: r.is_favourite, hasNote: Boolean(r.note) }]),
  );
}

export interface ConnectionNote {
  favourite: boolean;
  note: string | null;
  updatedAt: string;
  updatedBy: string | null;
}

interface NoteRow {
  is_favourite: boolean;
  note: string | null;
  updated_at: string;
  editor: { first_name: string | null; last_name: string | null } | null;
}

/** The favourite and the note of one relation, with who changed it last (E12 10). Null when there is none yet. */
export async function fetchNote(connectionId: string): Promise<ConnectionNote | null> {
  const { data, error } = await client()
    .from("connection_notes")
    .select("is_favourite, note, updated_at, editor:profile_cards!connection_notes_updated_by_fkey(first_name, last_name)")
    .eq("connection_id", connectionId)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const row = data as unknown as NoteRow;
  const editor = [row.editor?.first_name, row.editor?.last_name].filter(Boolean).join(" ");
  return { favourite: row.is_favourite, note: row.note, updatedAt: row.updated_at, updatedBy: editor || null };
}

/** Only the column that changes: an upsert on the relation leaves the other column as it is. */
export async function setFavourite(orgId: string, connectionId: string, favourite: boolean): Promise<void> {
  const { error } = await client()
    .from("connection_notes")
    .upsert({ connection_id: connectionId, org_id: orgId, is_favourite: favourite }, { onConflict: "connection_id" });
  if (error) throw error;
}

/** An empty note clears it: the trigger makes it null. */
export async function saveNote(orgId: string, connectionId: string, note: string): Promise<void> {
  const { error } = await client()
    .from("connection_notes")
    .upsert({ connection_id: connectionId, org_id: orgId, note: note.trim() || null }, { onConflict: "connection_id" });
  if (error) throw error;
}

// ------------------------------------------------------------------ terugblik (E12 10, F9 10, P.16)
// Only read, through the functions of 0089, so the app never works out the term itself. What the other side gave
// comes only once it is readable: before that the function gives null, not even whether he gave.

export interface ReviewSideData {
  parts: Record<string, string>;
  note: string | null;
  submittedAt: string;
  submittedBy: string | null;
}

export interface PersonReview {
  bookingId: string;
  projectName: string;
  startsOn: string;
  endsOn: string;
  until: string;
  /** The term still runs: who has not given can still fill in. */
  open: boolean;
  ours: ReviewSideData | null;
  theirs: ReviewSideData | null;
}

/** Per job that is over with this person what the company gave and what he gave once readable. Null for a lead. */
export async function fetchPersonReviews(connectionId: string): Promise<PersonReview[] | null> {
  const { data, error } = await client().rpc("person_reviews", { p_connection: connectionId });
  if (error) throw error;
  return (data as PersonReview[] | null) ?? null;
}

export interface ClientReview {
  bookingId: string;
  projectName: string;
  startsOn: string;
  endsOn: string;
  until: string;
  open: boolean;
  given: ReviewSideData | null;
  received: ReviewSideData | null;
}

/** Per job that is over with this client what the zzp'er gave and what the company gave once readable (F9 10). */
export async function fetchClientReviews(connectionId: string): Promise<ClientReview[]> {
  const { data: row, error: failed } = await client()
    .from("connections")
    .select("hiring_org_id")
    .eq("id", connectionId)
    .maybeSingle();
  if (failed) throw failed;
  if (!row?.hiring_org_id) return [];
  const { data, error } = await client().rpc("client_reviews", { p_org: row.hiring_org_id });
  if (error) throw error;
  return (data as ClientReview[] | null) ?? [];
}

export interface PassportReview {
  parts: Array<{ part: string; choice: string }>;
  note: string | null;
}

/**
 * What other companies said about his work, when he shows it on his passport and shares it with this company
 * (E12 10, F1 10). Without a company, a project or a date. Null when he does not show it or does not share.
 */
export async function fetchPassportReviews(connectionId: string): Promise<PassportReview[] | null> {
  const { data: row, error: failed } = await client()
    .from("connections")
    .select("worker_profile_id")
    .eq("id", connectionId)
    .maybeSingle();
  if (failed) throw failed;
  if (!row?.worker_profile_id) return null;
  const { data, error } = await client().rpc("reviews_for_profile", { p_profile: row.worker_profile_id });
  if (error) throw error;
  return (data as PassportReview[] | null) ?? null;
}

/** Whether he shows what companies said about his work on his passport (F1 10): profiles.show_reviews. */
export async function fetchShowReviews(profileId: string): Promise<boolean> {
  const { data, error } = await client().from("profiles").select("show_reviews").eq("id", profileId).maybeSingle();
  if (error) throw error;
  return Boolean(data?.show_reviews);
}
