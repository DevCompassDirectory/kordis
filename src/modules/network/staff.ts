// Eigen personeel (J6, ARCHITECTUUR 3.99). Read through staff_overview and staff_member (0075_own_staff.sql). The
// roles and the internal hourly rate are written to their tables directly, under the policies of 0068: roles by
// owner and planner, the rate by the owner alone. No state, so no function (DATABASE 15.4).
import { getSupabase } from "~/core/data/supabase";

function client() {
  const c = getSupabase();
  if (!c) throw new Error("Supabase is not configured");
  return c;
}

export interface StaffRole {
  id: string;
  name: string;
}

export interface StaffCertificates {
  shared: boolean;
  expired: boolean;
  expiring: boolean;
  missing: boolean;
}

export interface StaffRate {
  rateCents: number;
  validFrom: string;
}

export interface StaffRow {
  id: string;
  profileId: string;
  name: string;
  roles: StaffRole[];
  certificates: StaffCertificates;
  upcoming: number;
  next: { day: string; shiftName: string; projectId: string; projectName: string } | null;
  /** Only for the owner; null for the planner, and when none was filled in. */
  rate: StaffRate | null;
}

export interface StaffInvitation {
  tokenId: string;
  email: string;
  sentAt: string;
  roles: StaffRole[];
}

export interface StaffOverview {
  open: boolean;
  isOwner: boolean;
  members: StaffRow[];
  invitations: StaffInvitation[];
  earlier: Array<{ id: string; name: string; since: string }>;
}

type Raw = Record<string, unknown>;
const arr = (v: unknown): Raw[] => (Array.isArray(v) ? (v as Raw[]) : []);
const str = (v: unknown) => (typeof v === "string" ? v : "");
const roles = (v: unknown): StaffRole[] => arr(v).map((r) => ({ id: str(r.id), name: str(r.name) }));
const rate = (v: unknown): StaffRate | null =>
  v && typeof v === "object" ? { rateCents: Number((v as Raw).rateCents), validFrom: str((v as Raw).validFrom) } : null;

export function staffFrom(raw: unknown): StaffOverview | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Raw;
  return {
    open: o.open === true,
    isOwner: o.isOwner === true,
    members: arr(o.members).map((m) => {
      const c = (m.certificates ?? {}) as Raw;
      const next = m.next as Raw | null;
      return {
        id: str(m.id),
        profileId: str(m.profileId),
        name: str(m.name),
        roles: roles(m.roles),
        certificates: {
          shared: c.shared === true,
          expired: c.expired === true,
          expiring: c.expiring === true,
          missing: c.missing === true,
        },
        upcoming: Number(m.upcoming ?? 0),
        next: next
          ? { day: str(next.day), shiftName: str(next.shiftName), projectId: str(next.projectId), projectName: str(next.projectName) }
          : null,
        rate: rate(m.rate),
      };
    }),
    invitations: arr(o.invitations).map((i) => ({
      tokenId: str(i.tokenId),
      email: str(i.email),
      sentAt: str(i.sentAt),
      roles: roles(i.roles),
    })),
    earlier: arr(o.earlier).map((e) => ({ id: str(e.id), name: str(e.name), since: str(e.since) })),
  };
}

export async function fetchStaff(orgId: string): Promise<StaffOverview> {
  const { data, error } = await client().rpc("staff_overview", { p_org: orgId });
  if (error) throw error;
  const overview = staffFrom(data);
  if (!overview) throw new Error("not_found");
  return overview;
}

export interface StaffCertificate {
  typeKey: string;
  name: string;
  validUntil: string | null;
}

export interface StaffMember {
  id: string;
  orgId: string;
  profileId: string;
  name: string;
  active: boolean;
  isOwner: boolean;
  open: boolean;
  roles: Array<StaffRole & { certificates: Array<{ typeKey: string; name: string }> }>;
  /** Null when he does not share his passport with the company. */
  certificates: StaffCertificate[] | null;
  shifts: Array<{
    shiftId: string;
    day: string;
    name: string;
    startsAt: string;
    endsAt: string;
    projectId: string;
    projectName: string;
    roleName: string;
  }>;
  /** Only for the owner, newest first. */
  rates: Array<StaffRate & { id: string }> | null;
}

export function staffMemberFrom(raw: unknown): StaffMember | null {
  if (!raw || typeof raw !== "object") return null;
  const m = raw as Raw;
  return {
    id: str(m.id),
    orgId: str(m.orgId),
    profileId: str(m.profileId),
    name: str(m.name),
    active: m.active === true,
    isOwner: m.isOwner === true,
    open: m.open === true,
    roles: arr(m.roles).map((r) => ({
      id: str(r.id),
      name: str(r.name),
      certificates: arr(r.certificates).map((c) => ({ typeKey: str(c.typeKey), name: str(c.name) })),
    })),
    certificates: Array.isArray(m.certificates)
      ? arr(m.certificates).map((c) => ({
          typeKey: str(c.typeKey),
          name: str(c.name),
          validUntil: typeof c.validUntil === "string" ? c.validUntil : null,
        }))
      : null,
    shifts: arr(m.shifts).map((s) => ({
      shiftId: str(s.shiftId),
      day: str(s.day),
      name: str(s.name),
      startsAt: str(s.startsAt),
      endsAt: str(s.endsAt),
      projectId: str(s.projectId),
      projectName: str(s.projectName),
      roleName: str(s.roleName),
    })),
    rates: Array.isArray(m.rates)
      ? arr(m.rates).map((r) => ({ id: str(r.id), rateCents: Number(r.rateCents), validFrom: str(r.validFrom) }))
      : null,
  };
}

export async function fetchStaffMember(memberId: string): Promise<StaffMember> {
  const { data, error } = await client().rpc("staff_member", { p_member: memberId });
  if (error) throw error;
  const member = staffMemberFrom(data);
  if (!member) throw new Error("not_found");
  return member;
}

/** The certificates that a role of his asks and that he lacks today: only when he shares. */
export function missingFor(member: StaffMember): Array<{ role: string; certificate: string }> {
  if (!member.certificates) return [];
  const today = new Date().toISOString().slice(0, 10);
  const held = new Set(member.certificates.filter((c) => c.validUntil === null || c.validUntil >= today).map((c) => c.typeKey));
  return member.roles.flatMap((r) =>
    r.certificates.filter((c) => c.typeKey !== "other" && !held.has(c.typeKey)).map((c) => ({ role: r.name, certificate: c.name })),
  );
}

/** Set his roles to exactly these: what is gone is removed, what is new is added. */
export async function saveStaffRoles(orgId: string, memberId: string, before: string[], after: string[]): Promise<void> {
  const removed = before.filter((id) => !after.includes(id));
  const added = after.filter((id) => !before.includes(id));
  if (removed.length > 0) {
    const { error } = await client().from("member_work_roles").delete().eq("org_member_id", memberId).in("work_role_id", removed);
    if (error) throw error;
  }
  if (added.length > 0) {
    const { error } = await client()
      .from("member_work_roles")
      .upsert(
        added.map((id) => ({ org_id: orgId, org_member_id: memberId, work_role_id: id })),
        { onConflict: "org_member_id,work_role_id" },
      );
    if (error) throw error;
  }
}

/** The owner fills in or changes the rate from a day on. The same day again changes that one. */
export async function saveStaffRate(orgId: string, memberId: string, rateCents: number, validFrom: string): Promise<void> {
  const { error } = await client()
    .from("member_rates")
    .upsert(
      { org_id: orgId, org_member_id: memberId, rate_cents: rateCents, valid_from: validFrom },
      { onConflict: "org_member_id,valid_from" },
    );
  if (error) throw error;
}
