// The entry of cancel-booking in Deno. Secrets at Supabase: MAIL_API_KEY, MAIL_FROM, SITE_ORIGINS.
// Deployed with the check of Supabase on the token: there is always a session.
import { createDb, rateLimitHit } from "../_shared/db.ts";
import { allowedOrigins } from "../_shared/http.ts";
import { brevoSender, loggedSender } from "../_shared/mail/send.ts";
import { sessionUser } from "../_shared/session.ts";
import { type Cancelled, handle } from "./handle.ts";

const url = Deno.env.get("SUPABASE_URL") ?? "";
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const db = createDb(url, serviceKey);
const first = <T>(value: T | T[] | null): T | null => (Array.isArray(value) ? (value[0] ?? null) : value);
const none: Cancelled = {
  code: "unavailable", side: null, booking_id: null, project_id: null, project_name: null, org_name: null,
  worker_name: null, worker_has_account: null, link_made: null, recipients: null, crew_request_id: null, client_name: null,
};

Deno.serve((request) =>
  handle(request, {
    getUser: sessionUser(url, serviceKey),
    hit: rateLimitHit(db),
    cancel: async (actor, bookingId, reason, tokenHash) =>
      first(await db.rpc<Cancelled | Cancelled[]>("cancel_booking", { p_actor: actor, p_booking: bookingId, p_reason: reason, p_token_hash: tokenHash })) ?? none,
    send: loggedSender(brevoSender(Deno.env.get("MAIL_API_KEY"), Deno.env.get("MAIL_FROM")), db),
    origins: allowedOrigins(Deno.env.get("SITE_ORIGINS")),
    now: () => new Date(),
  }),
);
