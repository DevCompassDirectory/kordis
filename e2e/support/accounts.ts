// The accounts of a run (step 2.19). Every run has its own addresses on the test domain, so what an
// earlier run left behind never gets in the way. The planner gets a company the way registering with a
// pilot invitation makes one: through register_account, with the core of the pilot and the acceptances.
// In the main flow the zzp'er makes his own account. The test of Planning (P.22) makes its zzp'er and a
// medewerker of the planner's company here, the way registering and accepting an invitation do.
import { randomBytes } from "node:crypto";
import { legalDocuments } from "../../supabase/functions/_shared/legal.ts";
import { admin, assertTestAddress } from "./admin.ts";

export interface Account {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export interface Planner extends Account {
  userId: string;
  orgId: string;
  orgName: string;
}

/** A short mark for this run, also in the names, so a run is easy to find and to clean up. */
export function runMark(): string {
  return `${Date.now().toString(36)}${randomBytes(2).toString("hex")}`;
}

/** A password of the test, never written anywhere. */
function password(): string {
  return `${randomBytes(18).toString("base64url")}Aa1!`;
}

export function account(run: string, who: string, firstName: string, lastName: string): Account {
  return {
    email: assertTestAddress(`e2e-${run}-${who}@kordis-proef.invalid`),
    password: password(),
    firstName,
    lastName,
  };
}

/** The planner, owner of a company with the core of the pilot. */
export async function createPlanner(run: string): Promise<Planner> {
  const person = account(run, "planner", "Petra", `Planner ${run}`);
  const db = admin();
  const created = await db.auth.admin.createUser({ email: person.email, password: person.password, email_confirm: true });
  if (created.error || !created.data.user) throw new Error(`createUser: ${created.error?.message}`);
  const userId = created.data.user.id;
  const orgName = `E2E Podium ${run}`;
  const versions = Object.fromEntries(Object.entries(legalDocuments).map(([key, doc]) => [key, doc.version]));
  const registered = await db.rpc("register_account", {
    p_user_id: userId,
    p_email: person.email,
    p_first_name: person.firstName,
    p_last_name: person.lastName,
    p_kind: "company",
    p_org_name: orgName,
    p_country: "NL",
    p_registration_kind: "kvk",
    p_registration_number: "00000000",
    p_trade_register_number: null,
    p_vat_number: null,
    p_sector: "events",
    p_invite_hash: null,
    p_versions: versions,
    p_ip: "127.0.0.1",
  });
  const row = (Array.isArray(registered.data) ? registered.data[0] : registered.data) as { code: string; org_id: string } | null;
  if (registered.error || row?.code !== "ok") throw new Error(`register_account: ${registered.error?.message ?? row?.code}`);
  const orgId = row.org_id;
  // What the pilot invitation would have added: the core until the pilot ends, and the pilot agreement.
  const entitled = await db.from("org_entitlements").insert({ org_id: orgId, module_key: "core", source: "pilot", valid_until: "2027-09-30" });
  if (entitled.error) throw new Error(`org_entitlements: ${entitled.error.message}`);
  const accepted = await db.from("legal_acceptances").insert({
    profile_id: userId,
    org_id: orgId,
    document_key: "pilot",
    version: legalDocuments.pilot.version,
    ip_address: "127.0.0.1",
  });
  if (accepted.error) throw new Error(`legal_acceptances: ${accepted.error.message}`);
  return { ...person, userId, orgId, orgName };
}

/** A user of the test whose address is confirmed. */
async function createUser(person: Account): Promise<string> {
  const created = await admin().auth.admin.createUser({ email: person.email, password: person.password, email_confirm: true });
  if (created.error || !created.data.user) throw new Error(`createUser: ${created.error?.message}`);
  return created.data.user.id;
}

/** A zzp'er with his own one-person business, as registering does (register_account, kind sole_trader). */
export async function createWorker(
  run: string,
  who = "zzp",
  firstName = "Sven",
): Promise<Account & { userId: string; orgId: string }> {
  const person = account(run, who, firstName, `Zzp ${run}`);
  const userId = await createUser(person);
  const versions = Object.fromEntries(Object.entries(legalDocuments).map(([key, doc]) => [key, doc.version]));
  const registered = await admin().rpc("register_account", {
    p_user_id: userId,
    p_email: person.email,
    p_first_name: person.firstName,
    p_last_name: person.lastName,
    p_kind: "sole_trader",
    p_org_name: `${person.firstName} ${person.lastName} Rigging`,
    p_country: "NL",
    p_registration_kind: "kvk",
    p_registration_number: "00000000",
    p_trade_register_number: null,
    p_vat_number: null,
    p_sector: "events",
    p_invite_hash: null,
    p_versions: versions,
    p_ip: "127.0.0.1",
  });
  const row = (Array.isArray(registered.data) ? registered.data[0] : registered.data) as { code: string; org_id: string } | null;
  if (registered.error || row?.code !== "ok") throw new Error(`register_account: ${registered.error?.message ?? row?.code}`);
  return { ...person, userId, orgId: row.org_id };
}

/** A zzp'er who turned on hiring himself (H4, enable-hiring): he may take someone along (P.23). */
export async function enableHiring(worker: { userId: string; orgId: string }): Promise<void> {
  const enabled = await admin().rpc("hiring_enable", {
    p_actor: worker.userId,
    p_org: worker.orgId,
    p_dpa_version: legalDocuments.dpa.version,
    p_ip: "127.0.0.1",
  });
  if (enabled.error || enabled.data !== "ok") throw new Error(`hiring_enable: ${enabled.error?.message ?? String(enabled.data)}`);
}

/** The zzp'er in the network of the planner's company, as accepting an introduction makes it (E10, KE-2). */
export async function connect(planner: Pick<Planner, "orgId" | "userId">, worker: { userId: string; orgId: string; email: string }): Promise<void> {
  const made = await admin().from("connections").insert({
    hiring_org_id: planner.orgId,
    worker_org_id: worker.orgId,
    worker_profile_id: worker.userId,
    invite_email: worker.email,
    initiated_by_side: "hiring_org",
    state: "active",
    accepted_at: new Date().toISOString(),
    created_by: planner.userId,
  });
  if (made.error) throw new Error(`connections: ${made.error.message}`);
}

/** A medewerker of the planner's company, as accepting an invitation of Eigen personeel makes one (accept_org_invite). */
export async function createMember(run: string, planner: Planner): Promise<Account & { userId: string; memberId: string }> {
  const person = account(run, "medewerker", "Mila", `Medewerker ${run}`);
  const userId = await createUser(person);
  const db = admin();
  const profile = await db.from("profiles").insert({ id: userId, first_name: person.firstName, last_name: person.lastName, email: person.email });
  if (profile.error) throw new Error(`profiles: ${profile.error.message}`);
  const member = await db
    .from("org_members")
    .insert({ org_id: planner.orgId, profile_id: userId, role: "employee", invited_at: new Date().toISOString(), joined_at: new Date().toISOString() })
    .select("id")
    .single();
  if (member.error || !member.data) throw new Error(`org_members: ${member.error?.message}`);
  return { ...person, userId, memberId: (member.data as { id: string }).id };
}

/** Gives a medewerker a role of his company by its name, as Eigen personeel does (J6, member_work_roles). */
export async function giveRole(orgId: string, memberId: string, roleName: string): Promise<void> {
  const db = admin();
  const role = await db.from("work_roles").select("id").eq("org_id", orgId).eq("name", roleName).limit(1).single();
  if (role.error || !role.data) throw new Error(`work_roles: ${role.error?.message}`);
  const given = await db.from("member_work_roles").insert({ org_id: orgId, org_member_id: memberId, work_role_id: (role.data as { id: string }).id });
  if (given.error) throw new Error(`member_work_roles: ${given.error.message}`);
}

