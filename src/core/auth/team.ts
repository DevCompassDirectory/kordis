// Team en rollen (H3, ARCHITECTUUR 3.44): the team and the open invitations come from two database
// functions for the owner; a role, access and an invitation change through functions only.
import type { FunctionResult } from "~/core/data/callFunction";
import { getSupabase } from "~/core/data/supabase";
import { callWithSession } from "./session";

function client() {
  const c = getSupabase();
  if (!c) throw new Error("Supabase is not configured");
  return c;
}

export type TeamRole = "owner" | "planner" | "project_lead" | "employee" | "crew";
/** Crew is invited from Mijn crew (J13), not from Team en rollen: it is no choice in H3 (inviteRoles). */
export type InviteRole = "planner" | "project_lead" | "employee" | "crew";
export const inviteRoles: Array<Exclude<InviteRole, "crew">> = ["planner", "project_lead", "employee"];

export interface TeamMember {
  profileId: string;
  firstName: string;
  lastName: string;
  email: string;
  role: TeamRole;
  joinedAt: string;
  lastSignInAt: string | null;
  leadProjects: number;
}

export interface TeamInvite {
  id: string;
  email: string;
  role: InviteRole;
  createdAt: string;
  expiresAt: string;
}

export const memberName = (m: Pick<TeamMember, "firstName" | "lastName">) => `${m.firstName} ${m.lastName}`.trim();

export async function fetchTeam(orgId: string): Promise<TeamMember[]> {
  const { data, error } = await client().rpc("team_members", { p_org: orgId });
  if (error) throw error;
  return (data ?? []).map((r) => ({
    profileId: r.profile_id,
    firstName: r.first_name,
    lastName: r.last_name,
    email: r.email,
    role: r.role as TeamRole,
    joinedAt: r.joined_at,
    lastSignInAt: r.last_sign_in_at,
    leadProjects: r.lead_projects,
  }));
}

export async function fetchInvites(orgId: string): Promise<TeamInvite[]> {
  const { data, error } = await client().rpc("team_invites", { p_org: orgId });
  if (error) throw error;
  return (data ?? []).map((r) => ({ id: r.id, email: r.email, role: r.role as InviteRole, createdAt: r.created_at, expiresAt: r.expires_at }));
}

/**
 * Uitnodigen and Opnieuw sturen: invite-member, which revokes an earlier open link for the address. Sent again
 * without roles or name, the new link keeps those of the open invitation with the same role (0084).
 */
export async function inviteMember(orgId: string, email: string, role: InviteRole, workRoles: string[] = [], name?: string): Promise<FunctionResult<unknown>> {
  const withRoles = (role === "employee" || role === "crew") && workRoles.length > 0;
  const named = name?.trim() ? { name: name.trim() } : {};
  return callWithSession("invite-member", { orgId, email, role, ...(withRoles ? { workRoles } : {}), ...named });
}

async function rpcCode(name: "set_member_role" | "remove_member" | "revoke_org_invite", args: Record<string, string>): Promise<boolean> {
  const c = getSupabase();
  if (!c) return false;
  const { data, error } = await c.rpc(name as never, args as never);
  return !error && data === "ok";
}

export const setMemberRole = (orgId: string, profileId: string, role: InviteRole) =>
  rpcCode("set_member_role", { p_org: orgId, p_profile: profileId, p_role: role });
export const removeMember = (orgId: string, profileId: string) => rpcCode("remove_member", { p_org: orgId, p_profile: profileId });
export const revokeInvite = (orgId: string, tokenId: string) => rpcCode("revoke_org_invite", { p_org: orgId, p_token: tokenId });

/** After the password checked out (H3 4): the other becomes owner, you become planner. */
export async function transferOwnership(orgId: string, newOwner: string): Promise<boolean> {
  const c = getSupabase();
  if (!c) return false;
  const { error } = await c.rpc("transfer_ownership", { target_org: orgId, new_owner: newOwner });
  return !error;
}
