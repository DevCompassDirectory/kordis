// The entry of create-sub-booking in Deno. Secrets at Supabase: MAIL_API_KEY, MAIL_FROM, SITE_ORIGINS.
// Deployed with the check of Supabase on the token: there is always a session.
import { createDb, rateLimitHit } from "../_shared/db.ts";
import { allowedOrigins } from "../_shared/http.ts";
import type { CrewRequestMailRow } from "../_shared/mail/crewMails.ts";
import type { PlanningMailRow, ShiftLine } from "../_shared/mail/planningMails.ts";
import type { PlanningResult } from "../_shared/planning.ts";
import { brevoSender, loggedSender } from "../_shared/mail/send.ts";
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
    sendInvite: async (actor, bookingId, tokenHash, crew) =>
      first(await db.rpc<Sent | Sent[]>("create_sub_booking", {
        p_actor: actor,
        p_booking: bookingId,
        p_token_hash: tokenHash,
        p_slots: crew?.slotIds ?? null,
        p_crew_member: crew?.crewMemberId ?? null,
      })) ?? none,
    // Iemand meenemen (P.23): his shifts, on shifts of the job above (set_booking_shifts, 0097).
    setShifts: (actor, bookingId, slots) =>
      db.rpc<PlanningResult>("set_booking_shifts", { p_actor: actor, p_booking: bookingId, p_slots: slots }),
    shiftLines: (bookingId) => db.rpc<ShiftLine[]>("booking_shift_lines", { p_booking: bookingId }),
    planningRows: (ids) => db.rpc<PlanningMailRow[]>("planning_mail_rows", { p_ids: ids }),
    requestRows: (ids) => db.rpc<CrewRequestMailRow[]>("crew_request_mail_rows", { p_ids: ids }),
    markMailed: (id) => db.rpc<null>("reminder_emailed", { p_id: id }).then(() => undefined),
    send: loggedSender(brevoSender(Deno.env.get("MAIL_API_KEY"), Deno.env.get("MAIL_FROM")), db),
    origins: allowedOrigins(Deno.env.get("SITE_ORIGINS")),
    now: () => new Date(),
  }),
);
