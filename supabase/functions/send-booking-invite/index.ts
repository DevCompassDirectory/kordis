// The entry of send-booking-invite in Deno. Secrets at Supabase: MAIL_API_KEY, MAIL_FROM, SITE_ORIGINS.
// Deployed with the check of Supabase on the token: there is always a session.
import { createDb, rateLimitHit } from "../_shared/db.ts";
import { allowedOrigins } from "../_shared/http.ts";
import { brevoSender, loggedSender } from "../_shared/mail/send.ts";
import type { ShiftLine } from "../_shared/mail/planningMails.ts";
import type { PlanningResult } from "../_shared/planning.ts";
import { sessionUser } from "../_shared/session.ts";
import { handle, type Sent } from "./handle.ts";

const url = Deno.env.get("SUPABASE_URL") ?? "";
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const db = createDb(url, serviceKey);
const first = <T>(value: T | T[] | null): T | null => (Array.isArray(value) ? (value[0] ?? null) : value);
const none: Sent = {
  code: "unavailable", field: null, email: null, recipient_name: null, org_name: null, inviter_name: null,
  project_name: null, starts_on: null, ends_on: null, response_deadline: null,
};

Deno.serve((request) =>
  handle(request, {
    getUser: sessionUser(url, serviceKey),
    hit: rateLimitHit(db),
    sendInvite: async (actor, bookingId, tokenHash) =>
      first(await db.rpc<Sent | Sent[]>("send_booking_invite", { p_actor: actor, p_booking: bookingId, p_token_hash: tokenHash })) ?? none,
    setShifts: (actor, bookingId, slots) =>
      db.rpc<PlanningResult>("set_booking_shifts", { p_actor: actor, p_booking: bookingId, p_slots: slots }),
    shiftLines: (bookingId) => db.rpc<ShiftLine[]>("booking_shift_lines", { p_booking: bookingId }),
    send: loggedSender(brevoSender(Deno.env.get("MAIL_API_KEY"), Deno.env.get("MAIL_FROM")), db),
    origins: allowedOrigins(Deno.env.get("SITE_ORIGINS")),
    now: () => new Date(),
  }),
);
