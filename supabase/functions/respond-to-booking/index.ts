// The entry of respond-to-booking in Deno. Secrets at Supabase: MAIL_API_KEY, MAIL_FROM, SITE_ORIGINS.
// Deployed with --no-verify-jwt: declining works with only the token. Accepting reads the session itself.
import { createDb, rateLimitHit } from "../_shared/db.ts";
import { allowedOrigins } from "../_shared/http.ts";
import type { CrewRequestMailRow } from "../_shared/mail/crewMails.ts";
import { brevoSender, loggedSender } from "../_shared/mail/send.ts";
import { sessionUser } from "../_shared/session.ts";
import { handle, type Responded } from "./handle.ts";

const url = Deno.env.get("SUPABASE_URL") ?? "";
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const db = createDb(url, serviceKey);
const first = <T>(value: T | T[] | null): T | null => (Array.isArray(value) ? (value[0] ?? null) : value);
const none: Responded = { code: "unavailable", booking_id: null, project_id: null, project_name: null, worker_name: null, recipients: null };

Deno.serve((request) =>
  handle(request, {
    hit: rateLimitHit(db),
    getUser: sessionUser(url, serviceKey),
    respond: async ({ userId, hash, bookingId, action, reason }) =>
      first(await db.rpc<Responded | Responded[]>("respond_to_booking", {
        p_actor: userId,
        p_token_hash: hash,
        p_booking: bookingId,
        p_action: action,
        p_reason: reason,
      })) ?? none,
    send: loggedSender(brevoSender(Deno.env.get("MAIL_API_KEY"), Deno.env.get("MAIL_FROM")), db),
    requestRows: (ids) => db.rpc<CrewRequestMailRow[]>("crew_request_mail_rows", { p_ids: ids }),
    markMailed: (id) => db.rpc<null>("reminder_emailed", { p_id: id }).then(() => undefined),
    origins: allowedOrigins(Deno.env.get("SITE_ORIGINS")),
    now: () => new Date(),
    pendingSignatures: (bookingId) => db.rpc<string[]>("pending_signature_requests", { p_booking: bookingId }),
    issueSignature: (requestId, hash) =>
      db.rpc<{ code: string; email?: string; title?: string; orgName?: string }>("issue_signature_token_as", {
        p_actor: null, p_request: requestId, p_token_hash: hash,
      }),
  }),
);
