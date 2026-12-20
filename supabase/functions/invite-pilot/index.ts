// The entry of invite-pilot in Deno. Secrets at Supabase: MAIL_API_KEY, MAIL_FROM, SITE_ORIGINS. Deployed
// with --no-verify-jwt: the function checks the key or the session itself, and a key is no session.
import { createDb } from "../_shared/db.ts";
import { allowedOrigins } from "../_shared/http.ts";
import { sessionUser } from "../_shared/session.ts";
import { brevoSender, loggedSender } from "../_shared/mail/send.ts";
import { handle } from "./handle.ts";

const url = Deno.env.get("SUPABASE_URL") ?? "";
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const db = createDb(url, serviceKey);
const first = <T>(value: T | T[] | null): T | null => (Array.isArray(value) ? (value[0] ?? null) : value);

Deno.serve((request) =>
  handle(request, {
    serviceKey,
    createInvite: async (email, hash) =>
      first(await db.rpc<{ token_id: string; expires_at: string } | null>("create_pilot_invite", { p_email: email, p_token_hash: hash })) ??
      { token_id: null, expires_at: null },
    createAdminInvite: async (actor, email, hash) =>
      first(
        await db.rpc<{ token_id: string | null; expires_at: string | null } | null>("admin_pilot_invite", {
          p_actor: actor,
          p_email: email,
          p_token_hash: hash,
        }),
      ) ?? { token_id: null, expires_at: null },
    getUser: sessionUser(url, serviceKey),
    origins: allowedOrigins(Deno.env.get("SITE_ORIGINS")),
    send: loggedSender(brevoSender(Deno.env.get("MAIL_API_KEY"), Deno.env.get("MAIL_FROM")), db),
    site: allowedOrigins(Deno.env.get("SITE_ORIGINS"))[0] ?? "",
  }),
);
