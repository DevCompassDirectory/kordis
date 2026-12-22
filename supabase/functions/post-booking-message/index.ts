// The entry of post-booking-message in Deno. Secrets at Supabase: MAIL_API_KEY, MAIL_FROM, SITE_ORIGINS.
// Deployed with the check of Supabase on the token: there is always a session.
import { createDb, rateLimitHit } from "../_shared/db.ts";
import { allowedOrigins } from "../_shared/http.ts";
import { brevoSender, loggedSender } from "../_shared/mail/send.ts";
import { sessionUser } from "../_shared/session.ts";
import { handle, type Posted } from "./handle.ts";

const url = Deno.env.get("SUPABASE_URL") ?? "";
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const db = createDb(url, serviceKey);
const first = <T>(value: T | T[] | null): T | null => (Array.isArray(value) ? (value[0] ?? null) : value);
const none: Posted = { code: "unavailable", to_worker: null, mail_to: null, booking_id: null, project_id: null, project_name: null, sender_name: null };

Deno.serve((request) =>
  handle(request, {
    getUser: sessionUser(url, serviceKey),
    hit: rateLimitHit(db),
    post: async (actor, bookingId, body) =>
      first(await db.rpc<Posted | Posted[]>("post_booking_message_as", { p_actor: actor, p_booking: bookingId, p_body: body })) ?? none,
    send: loggedSender(brevoSender(Deno.env.get("MAIL_API_KEY"), Deno.env.get("MAIL_FROM")), db),
    origins: allowedOrigins(Deno.env.get("SITE_ORIGINS")),
    now: () => new Date(),
  }),
);
