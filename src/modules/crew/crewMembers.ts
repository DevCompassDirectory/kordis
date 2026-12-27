// Mijn crew (J13) and a crewlid (J14), step P.13a, ARCHITECTUUR 3.108. Reading goes through crew_list,
// crew_member_detail and crew_availability (0071), which give nothing to anyone but owner and planner of the supplier.
// Adding, the roles and Uit de crew halen go through edge functions; a new crewlid in service is an invitation with
// the role crew (invite-member, D1). Adding someone sends him nothing (J13 8). Iemand nieuw as zzp'er (P.13b) is the
// kennismaking (invite-connection with crewRoles, D5): he stands in the crew as invited until he accepts.
import type { FunctionResult } from "~/core/data/callFunction";
import { callWithSession } from "~/core/auth/session";
import { inviteMember, revokeInvite } from "~/core/auth/team";
import { getSupabase } from "~/core/data/supabase";
import type { CertificateStatus } from "~/core/status/certificateStatus";
import type { RoleCertificate } from "~/core/roles/workRoles";
import type { Answer } from "./crewRequests";

function client() {
  const c = getSupabase();
  if (!c) throw new Error("Supabase is not configured");
  return c;
}

type Raw = Record<string, unknown>;
const arr = (v: unknown): Raw[] => (Array.isArray(v) ? (v as Raw[]) : []);
const str = (v: unknown) => (typeof v === "string" ? v : "");
const strOrNull = (v: unknown) => (typeof v === "string" && v !== "" ? v : null);
const roles = (v: unknown) => arr(v).map((r) => ({ id: str(r.id), name: str(r.name) }));

export type CrewKind = "employee" | "worker";

export interface CrewRow {
  id: string;
  kind: CrewKind;
  /** The role of someone in service: employee, or crew. */
  memberRole: string | null;
  name: string;
  /** Only while a zzp'er has not accepted his invitation. */
  email: string | null;
  businessName: string | null;
  invited: boolean;
  invitedAt: string | null;
  roles: Array<{ id: string; name: string }>;
  /** The relation of a zzp'er: Herinner and Intrekken of his kennismaking go by it. */
  connectionId: string | null;
  /** types: the types of certificate he holds now, for the filter Certificaat (J13 3). */
  certificates: { shared: false } | { shared: true; types: string[]; expired: boolean; expiring: boolean; missing: boolean };
  nextDay: string | null;
  addedAt: string;
  /** A zzp'er: whether he consented to sharing his name with the clients (J13, U.6). Null for someone in service. */
  shared: boolean | null;
}

export interface CrewInvitation {
  tokenId: string;
  /** The name given at Iemand nieuw, when there was one. */
  name: string | null;
  email: string;
  sentAt: string;
  expiresAt: string;
  roles: Array<{ id: string; name: string }>;
}

export interface CrewOverview {
  open: boolean;
  members: CrewRow[];
  invitations: CrewInvitation[];
}

export function crewFrom(raw: unknown): CrewOverview | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Raw;
  return {
    open: o.open === true,
    members: arr(o.members).map((m) => {
      const c = (m.certificates ?? {}) as Raw;
      return {
        id: str(m.id),
        kind: m.kind === "worker" ? "worker" : "employee",
        memberRole: strOrNull(m.memberRole),
        name: str(m.name),
        email: strOrNull(m.email),
        businessName: strOrNull(m.businessName),
        invited: m.invited === true,
        invitedAt: strOrNull(m.invitedAt),
        roles: roles(m.roles),
        connectionId: strOrNull(m.connectionId),
        certificates: c.shared === true
          ? { shared: true, types: (Array.isArray(c.types) ? c.types : []).map(String), expired: c.expired === true, expiring: c.expiring === true, missing: c.missing === true } : { shared: false },
        nextDay: strOrNull(m.nextDay),
        addedAt: str(m.addedAt),
        shared: typeof m.shared === "boolean" ? m.shared : null,
      };
    }),
    invitations: arr(o.invitations).map((i) => ({ tokenId: str(i.tokenId), name: strOrNull(i.name), email: str(i.email), sentAt: str(i.sentAt), expiresAt: str(i.expiresAt), roles: roles(i.roles) })),
  };
}

export async function fetchCrew(orgId: string): Promise<CrewOverview> {
  // crew_list gives no relation; crew_members is readable for owner and planner (0071), for Herinner and Intrekken.
  const [list, links] = await Promise.all([
    client().rpc("crew_list", { p_org: orgId }),
    client().from("crew_members").select("id, connection_id").eq("org_id", orgId).is("removed_at", null),
  ]);
  if (list.error) throw list.error;
  const overview = crewFrom(list.data);
  if (!overview) throw new Error("not_found");
  const byId = new Map(((links.data ?? []) as Array<{ id: string; connection_id: string | null }>).map((r) => [r.id, r.connection_id]));
  for (const m of overview.members) m.connectionId = m.connectionId ?? byId.get(m.id) ?? null;
  return overview;
}

/** A zzp'er invited into the crew who did not accept yet: he stands under Uitnodigingen die openstaan (J13 3). */
export const invitedWorker = (row: CrewRow) => row.kind === "worker" && row.invited;

export interface CrewFilters {
  search: string;
  role: string | null;
  kind: CrewKind | null;
  /** A type of certificate: only who shares and holds it now. */
  certificate?: string | null;
}

/** On name, as crew_list gives it. Kordis puts nobody first (J13 8). */
export function filterCrew(rows: CrewRow[], f: CrewFilters): CrewRow[] {
  const q = f.search.trim().toLocaleLowerCase("nl");
  return rows
    .filter((r) => q === "" || r.name.toLocaleLowerCase("nl").includes(q))
    .filter((r) => !f.role || r.roles.some((x) => x.id === f.role))
    .filter((r) => !f.kind || r.kind === f.kind)
    .filter((r) => !f.certificate || (r.certificates.shared && r.certificates.types.includes(f.certificate)));
}

/** Under the filter Certificaat: how many of the others are left out because they do not share (J13 3). */
export function notSharing(rows: CrewRow[], f: CrewFilters): number {
  if (!f.certificate) return 0;
  return filterCrew(rows, { ...f, certificate: null }).filter((r) => !r.certificates.shared).length;
}

// ------------------------------------------------------------------ J14

export interface CrewDeployment {
  slotId: string;
  requestId: string;
  clientName: string;
  projectName: string;
  shiftId: string;
  day: string;
  startsAt: string;
  endsAt: string;
  roleName: string;
  slotState: string;
  companyState: string | null;
  bookingId: string | null;
  bookingState: string | null;
}

export interface CrewMemberDetail {
  id: string;
  kind: CrewKind;
  name: string;
  businessName: string | null;
  phone: string | null;
  email: string | null;
  invited: boolean;
  addedAt: string;
  removedAt: string | null;
  roles: Array<{ id: string; name: string; certificates: RoleCertificate[] }>;
  /** Null when he does not share his passport with the supplier. */
  certificates: Array<{ typeKey: string; customName: string | null; validUntil: string | null; status: CertificateStatus }> | null;
  deployments: CrewDeployment[];
  hasAgreement: boolean;
  connectionId: string | null;
  /** As CrewMember.shared (U.6). */
  shared: boolean | null;
}

export function memberFrom(raw: unknown): CrewMemberDetail | null {
  if (!raw || typeof raw !== "object") return null;
  const d = raw as Raw;
  return {
    id: str(d.id),
    kind: d.kind === "worker" ? "worker" : "employee",
    name: str(d.name),
    businessName: strOrNull(d.businessName),
    phone: strOrNull(d.phone),
    email: strOrNull(d.email),
    invited: d.invited === true,
    addedAt: str(d.addedAt),
    removedAt: strOrNull(d.removedAt),
    roles: arr(d.roles).map((r) => ({
      id: str(r.id),
      name: str(r.name),
      certificates: arr(r.certificates).map((c) => ({ typeKey: str(c.typeKey), customName: strOrNull(c.customName) })) as RoleCertificate[],
    })),
    certificates: Array.isArray(d.certificates)
      ? arr(d.certificates).map((c) => ({ typeKey: str(c.typeKey), customName: strOrNull(c.customName), validUntil: strOrNull(c.validUntil), status: str(c.status) as CertificateStatus }))
      : null,
    deployments: arr(d.deployments).map((x) => ({
      slotId: str(x.slotId),
      requestId: str(x.requestId),
      clientName: str(x.clientName),
      projectName: str(x.projectName),
      shiftId: str(x.shiftId),
      day: str(x.day),
      startsAt: str(x.startsAt),
      endsAt: str(x.endsAt),
      roleName: str(x.roleName),
      slotState: str(x.slotState),
      companyState: strOrNull(x.companyState),
      bookingId: strOrNull(x.bookingId),
      bookingState: strOrNull(x.bookingState),
    })),
    hasAgreement: d.hasAgreement === true,
    connectionId: strOrNull(d.connectionId),
    shared: typeof d.shared === "boolean" ? d.shared : null,
  };
}

export async function fetchCrewMember(crewMemberId: string): Promise<CrewMemberDetail> {
  const { data, error } = await client().rpc("crew_member_detail", { p_crew_member: crewMemberId });
  if (error) throw error;
  const member = memberFrom(data);
  if (!member) throw new Error("not_found");
  return member;
}

/** Per day kan, bezet, onbekend or ingezet bij jou (crew_availability): never why, never hours. */
export type DayAnswer = Answer | "deployed";

/** One day of a crewlid. Ingezet says where: a request of this supplier (J12), or an own project of it (J2). */
export interface CrewDay {
  day: string;
  answer: DayAnswer;
  requestId: string | null;
  projectId: string | null;
}

/** crew_availability takes at most 63 days: a month and a bit (0085). */
export const availabilityMaxDays = 63;

export const crewAvailabilityKey = (orgId: string | null, from: string, to: string) => ["crewAvailability", orgId, from, to] as const;

export async function fetchCrewAvailability(orgId: string, from: string, to: string): Promise<Map<string, CrewDay[]>> {
  const { data, error } = await client().rpc("crew_availability", { p_org: orgId, p_from: from, p_to: to });
  if (error) throw error;
  const byMember = new Map<string, CrewDay[]>();
  for (const row of (data ?? []) as Array<{ crew_member_id: string; day: string; answer: string; request_id?: string | null; project_id?: string | null }>) {
    const answer: DayAnswer = row.answer === "deployed" ? "deployed" : row.answer === "can" ? "can" : row.answer === "busy" ? "busy" : "unknown";
    const day: CrewDay = { day: row.day, answer, requestId: answer === "deployed" ? (row.request_id ?? null) : null, projectId: answer === "deployed" ? (row.project_id ?? null) : null };
    const list = byMember.get(row.crew_member_id);
    if (list) list.push(day);
    else byMember.set(row.crew_member_id, [day]);
  }
  return byMember;
}

/** The names behind Ingezet: the company of a request, the name of an own project. */
export async function fetchOwnProjectNames(ids: string[]): Promise<Map<string, string>> {
  if (ids.length === 0) return new Map();
  const { data, error } = await client().from("projects").select("id, name").in("id", ids);
  if (error) throw error;
  return new Map(((data ?? []) as Array<{ id: string; name: string }>).map((p) => [p.id, p.name]));
}

// ------------------------------------------------------------------ Crewlid toevoegen

/** Uit Eigen personeel: the medewerkers of the business (staff_overview, 0075). */
export async function fetchStaffChoices(orgId: string): Promise<Array<{ memberId: string; name: string; roleIds: string[] }>> {
  const { data, error } = await client().rpc("staff_overview", { p_org: orgId });
  if (error) throw error;
  const members = arr((data as Raw | null)?.members);
  return members.map((m) => ({ memberId: str(m.id), name: str(m.name), roleIds: roles(m.roles).map((r) => r.id) }));
}

/** Uit je netwerk: the zzp'ers with an active relation (network_overview). */
export async function fetchNetworkChoices(orgId: string): Promise<Array<{ connectionId: string; name: string; businessName: string | null }>> {
  const { data, error } = await client().rpc("network_overview", { p_org: orgId });
  if (error) throw error;
  return ((data ?? []) as Array<{ id: string; state: string; person_name: string | null; business_name: string | null; invite_name: string | null }>)
    .filter((r) => r.state === "active")
    .map((r) => ({ connectionId: r.id, name: r.person_name ?? r.invite_name ?? "", businessName: r.business_name }))
    .sort((a, b) => a.name.localeCompare(b.name, "nl"));
}

/** A role picked in the dialog that does not exist yet: made by set_crew_member_roles from its name. */
export const newRolePrefix = "new:";
export const splitRoles = (ids: string[]) => ({
  roleIds: ids.filter((id) => !id.startsWith(newRolePrefix)),
  newNames: ids.filter((id) => id.startsWith(newRolePrefix)).map((id) => id.slice(newRolePrefix.length)),
});

export function addCrewMember(
  input: { orgId: string; memberId?: string; connectionId?: string; roleIds: string[] },
): Promise<FunctionResult<{ crewMemberId?: string }>> {
  return callWithSession("add-crew-member", {
    orgId: input.orgId,
    ...(input.memberId ? { memberId: input.memberId } : {}),
    ...(input.connectionId ? { connectionId: input.connectionId } : {}),
    roleIds: input.roleIds,
  });
}

export function setCrewMemberRoles(crewMemberId: string, ids: string[]): Promise<FunctionResult<{ roleIds?: string[] }>> {
  return callWithSession("set-crew-member-roles", { crewMemberId, ...splitRoles(ids) });
}

export interface Upcoming {
  slotId: string;
  requestId: string;
  shiftId: string;
  day: string;
  startsAt: string;
  endsAt: string;
}

/** Uit de crew halen. revokeAccess: also his access to the business, only the owner, only for the role crew. */
export function removeCrewMember(crewMemberId: string, revokeAccess: boolean): Promise<FunctionResult<{ upcoming?: Upcoming[] }>> {
  return callWithSession("remove-crew-member", { crewMemberId, ...(revokeAccess ? { revokeAccess: true } : {}) });
}

/** Iemand nieuw, in dienst: an invitation with the role crew, his name and his roles, accepted through D1. Herinner is the same call. */
export const inviteCrewMember = (orgId: string, email: string, roleIds: string[], name?: string) => inviteMember(orgId, email, "crew", roleIds, name);

/** Iemand nieuw, zzp'er: the kennismaking (D5) with the roles, which hold after he accepts (invite-connection, 0085). */
export function inviteCrewWorker(orgId: string, email: string, name: string, crewRoles: string[]): Promise<FunctionResult<{ connectionId: string; email: string }>> {
  return callWithSession("invite-connection", { orgId, side: "hiring_org", email, name, crewRoles });
}

/** Herinner of a kennismaking: invite-connection with the relation, a new link. */
export function remindCrewWorker(connectionId: string): Promise<FunctionResult<{ connectionId: string; email: string }>> {
  return callWithSession("invite-connection", { connectionId });
}

/** Intrekken of a kennismaking (revoke_connection_invite, 0040): the relation ends, so he leaves the crew. */
export async function revokeCrewWorker(connectionId: string): Promise<boolean> {
  const { data, error } = await client().rpc("revoke_connection_invite", { p_connection: connectionId });
  return !error && data === "ok";
}

/** Intrekken of an open invitation: the planner may, for the role crew (0084). */
export const revokeCrewInvite = (orgId: string, tokenId: string) => revokeInvite(orgId, tokenId);
