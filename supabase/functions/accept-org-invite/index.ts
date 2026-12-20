// The entry of accept-org-invite in Deno. Secrets at Supabase: MAIL_API_KEY, MAIL_FROM, SITE_ORIGINS.
// Deployed with --no-verify-jwt: whoever opens the link may have no session. With one, the function
// reads it itself.
import { confirmedUserCreator, userDeleter } from "../_shared/admin.ts";
import { createDb, rateLimitHit } from "../_shared/db.ts";
import { allowedOrigins } from "../_shared/http.ts";
import { brevoSender, loggedSender } from "../_shared/mail/send.ts";
import { sessionUser } from "../_shared/session.ts";
import { handle, type InviteView, type MailFacts } from "./handle.ts";

const url = Deno.env.get("SUPABASE_URL") ?? "";
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const db = createDb(url, serviceKey);
const first = <T>(value: T | T[] | null): T | null => (Array.isArray(value) ? (value[0] ?? null) : value);

Deno.serve((request) =>
  handle(request, {
    hit: rateLimitHit(db),
    getUser: sessionUser(url, serviceKey),
    view: (hash) => db.rpc<InviteView>("invite_view", { p_token_hash: hash }),
    accept: async (hash, userId, firstName, lastName) =>
      first(await db.rpc<{ code: string; member_org: string | null } | null>("accept_org_invite", {
        p_token_hash: hash,
        p_user_id: userId,
        p_first_name: firstName,
        p_last_name: lastName,
      })) ?? { code: "unavailable", member_org: null },
    decline: (hash) => db.rpc<MailFacts>("decline_org_invite", { p_token_hash: hash }),
    request: (hash) => db.rpc<MailFacts>("request_new_invite", { p_token_hash: hash }),
    createUser: confirmedUserCreator(url, serviceKey),
    deleteUser: userDeleter(url, serviceKey),
    send: loggedSender(brevoSender(Deno.env.get("MAIL_API_KEY"), Deno.env.get("MAIL_FROM")), db),
    origins: allowedOrigins(Deno.env.get("SITE_ORIGINS")),
    now: () => new Date(),
  }),
);
