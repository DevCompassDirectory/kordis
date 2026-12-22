// The entry of accept-connection in Deno. Secrets at Supabase: MAIL_API_KEY, MAIL_FROM, SITE_ORIGINS.
// Deployed with --no-verify-jwt: declining works with only the token. Accepting reads the session itself.
import { createDb, rateLimitHit } from "../_shared/db.ts";
import { allowedOrigins } from "../_shared/http.ts";
import { brevoSender, loggedSender } from "../_shared/mail/send.ts";
import { sessionUser } from "../_shared/session.ts";
import { type Accepted, type Agreed, type Declined, handle } from "./handle.ts";

const url = Deno.env.get("SUPABASE_URL") ?? "";
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const db = createDb(url, serviceKey);
const first = <T>(value: T | T[] | null): T | null => (Array.isArray(value) ? (value[0] ?? null) : value);

Deno.serve((request) =>
  handle(request, {
    hit: rateLimitHit(db),
    getUser: sessionUser(url, serviceKey),
    accept: async ({ userId, hash, connectionId, orgId }) =>
      first(await db.rpc<Accepted | Accepted[]>("accept_connection", {
        p_user: userId,
        p_token_hash: hash,
        p_connection: connectionId,
        p_org: orgId,
      })) ?? { code: "unavailable", connection_id: null, side: null, sender_email: null, accepter_name: null },
    agree: async (userId, proposalId) =>
      first(await db.rpc<Agreed | Agreed[]>("respond_standing_terms", { p_actor: userId, p_proposal: proposalId, p_action: "accept" })) ??
      { code: "unavailable", responder_name: null, recipients: null },
    decline: ({ hash, connectionId, userId }) =>
      db.rpc<Declined>("decline_connection", { p_token_hash: hash, p_connection: connectionId, p_user: userId }),
    send: loggedSender(brevoSender(Deno.env.get("MAIL_API_KEY"), Deno.env.get("MAIL_FROM")), db),
    origins: allowedOrigins(Deno.env.get("SITE_ORIGINS")),
    now: () => new Date(),
  }),
);
