// The accounts of a run (step 2.19). Every run has its own addresses on the test domain, so what an
// earlier run left behind never gets in the way. The planner gets a company the way registering with a
// pilot invitation makes one: through register_account, with the core of the pilot and the acceptances.
// The zzp'er makes his own account in the flow.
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
