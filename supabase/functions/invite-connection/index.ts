// The entry of invite-connection in Deno. Secrets at Supabase: MAIL_API_KEY, MAIL_FROM, SITE_ORIGINS.
// Deployed with the check of Supabase on the token: there is always a session.
import { createDb, rateLimitHit } from "../_shared/db.ts";
import { allowedOrigins } from "../_shared/http.ts";
import { brevoSender, loggedSender } from "../_shared/mail/send.ts";
import { sessionUser } from "../_shared/session.ts";
import { type Created, handle, type Target } from "./handle.ts";

const url = Deno.env.get("SUPABASE_URL") ?? "";
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const db = createDb(url, serviceKey);
const first = <T>(value: T | T[] | null): T | null => (Array.isArray(value) ? (value[0] ?? null) : value);

Deno.serve((request) =>
  handle(request, {
    getUser: sessionUser(url, serviceKey),
    hit: rateLimitHit(db),
    create: async (args) =>
      first(await db.rpc<Created | Created[]>("create_connection_invite", {
        p_actor: args.actor,
        p_org: args.orgId,
        p_side: args.side,
        p_email: args.email,
        p_name: args.name,
        p_token_hash: args.tokenHash,
      })) ?? { code: "unavailable", connection_id: null, org_name: null, inviter_name: null, expires_at: null },
    target: async (actor, connectionId) =>
      first(await db.rpc<Target | Target[]>("connection_invite_target", { p_actor: actor, p_connection: connectionId })),
    send: loggedSender(brevoSender(Deno.env.get("MAIL_API_KEY"), Deno.env.get("MAIL_FROM")), db),
    origins: allowedOrigins(Deno.env.get("SITE_ORIGINS")),
    now: () => new Date(),
  }),
);
