// The entry of register-account in Deno. Secrets at Supabase: MAIL_API_KEY, MAIL_FROM, SITE_ORIGINS, and
// REGISTRATION_MODE (invite_only or open; without it, invite_only), KVK_API_KEY for the check of a
// Dutch number right after registering. SUPABASE_URL and
// SUPABASE_SERVICE_ROLE_KEY are given to every function by Supabase itself. Deployed with --no-verify-jwt:
// whoever registers has no session yet.
import { createDb, rateLimitHit } from "../_shared/db.ts";
import { allowedOrigins } from "../_shared/http.ts";
import { kvkLookup, kvkProductionBase } from "../_shared/kvk.ts";
import { brevoSender, loggedSender } from "../_shared/mail/send.ts";
import { type CheckStart, checkCompany } from "../_shared/registrationCheck.ts";
import { type AcceptedIntro, type CheckedInvite, type CreatedUser, defaultMode, handle, type RegistrationMode } from "./handle.ts";

const url = Deno.env.get("SUPABASE_URL") ?? "";
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const db = createDb(url, serviceKey);
const admin = { apikey: serviceKey, Authorization: `Bearer ${serviceKey}`, "Content-Type": "application/json" };
const mode: RegistrationMode = Deno.env.get("REGISTRATION_MODE") === "open" ? "open" : defaultMode;

/** The user, unconfirmed, and the token for the link in our own mail. Supabase sends no mail for this. */
async function createUser(email: string, password: string): Promise<CreatedUser> {
  const response = await fetch(`${url}/auth/v1/admin/generate_link`, {
    method: "POST",
    headers: admin,
    body: JSON.stringify({ type: "signup", email, password }),
  });
  const body = (await response.json().catch(() => ({}))) as { id?: string; hashed_token?: string; error_code?: string; code?: string };
  if (response.ok && body.id && body.hashed_token) return { ok: true, id: body.id, tokenHash: body.hashed_token };
  const code = body.error_code ?? body.code ?? "";
  if (code === "email_exists" || code === "user_already_exists") return { ok: false, reason: "exists" };
  if (code === "weak_password") return { ok: false, reason: "weak" };
  return { ok: false, reason: "failed" };
}

/** PostgREST gives one row of a function with out parameters as an object; take an array as well. */
const first = <T>(value: T | T[] | null): T | null => (Array.isArray(value) ? (value[0] ?? null) : value);

async function deleteUser(id: string): Promise<void> {
  await fetch(`${url}/auth/v1/admin/users/${encodeURIComponent(id)}`, { method: "DELETE", headers: admin });
}

Deno.serve((request) =>
  handle(request, {
    hit: rateLimitHit(db),
    checkInvite: async (hash) => {
      const row = first(await db.rpc<CheckedInvite | null>("registration_invite_check", { p_token_hash: hash }));
      return row ?? { code: "token_invalid", email: null };
    },
    acceptIntro: async (userId, hash) => first(await db.rpc<AcceptedIntro | AcceptedIntro[] | null>("accept_connection", { p_user: userId, p_token_hash: hash })) ?? null,
    emailTaken: (email) => db.rpc<boolean>("account_email_taken", { p_email: email }),
    createUser,
    register: async (args) => {
      const row = first(await db.rpc<{ code: string; org_id: string | null } | null>("register_account", {
        p_user_id: args.userId,
        p_email: args.email,
        p_first_name: args.firstName,
        p_last_name: args.lastName,
        p_kind: args.kind,
        p_org_name: args.orgName,
        p_country: args.countryCode,
        p_registration_kind: args.registrationKind,
        p_registration_number: args.registrationNumber,
        p_trade_register_number: args.tradeRegisterNumber,
        p_vat_number: args.vatNumber,
        p_sector: args.sector,
        p_invite_hash: args.inviteHash,
        p_versions: args.versions,
        p_ip: args.ip,
      }));
      return row ?? { code: "failed", org_id: null };
    },
    deleteUser,
    send: loggedSender(brevoSender(Deno.env.get("MAIL_API_KEY"), Deno.env.get("MAIL_FROM")), db),
    checkNumber: (actor, orgId) =>
      checkCompany(
        {
          start: async (a, o) =>
            first(await db.rpc<CheckStart | CheckStart[]>("registration_check_start", { p_actor: a, p_org: o })) ?? { code: "unavailable", number: null },
          cancel: async (o) => {
            await db.rpc("registration_check_cancel", { p_org: o });
          },
          verified: async (o, number) => (await db.rpc<string | null>("registration_verified", { p_org: o, p_number: number })) ?? null,
          lookup: kvkLookup(Deno.env.get("KVK_API_KEY"), Deno.env.get("KVK_API_URL") || kvkProductionBase),
        },
        actor,
        orgId,
      ),
    origins: allowedOrigins(Deno.env.get("SITE_ORIGINS")),
    mode,
    now: () => new Date(),
  }),
);
