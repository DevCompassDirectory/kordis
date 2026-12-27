// The entry of assign-inquiry in Deno. Secrets at Supabase: MAIL_API_KEY, MAIL_FROM, SITE_ORIGINS.
// Deployed with the check of Supabase on the token: there is always a session.
import { createDb, rateLimitHit } from "../_shared/db.ts";
import { allowedOrigins } from "../_shared/http.ts";
import type { AskMailRow } from "../_shared/mail/askMails.ts";
import type { PlanningMailRow } from "../_shared/mail/planningMails.ts";
import { brevoSender, loggedSender } from "../_shared/mail/send.ts";
import { sessionUser } from "../_shared/session.ts";
import { type Assigned, type AssignedShifts, handle } from "./handle.ts";

const url = Deno.env.get("SUPABASE_URL") ?? "";
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const db = createDb(url, serviceKey);

Deno.serve((request) =>
  handle(request, {
    getUser: sessionUser(url, serviceKey),
    hit: rateLimitHit(db),
    assign: async (actor, responseId, action, hashes) =>
      (await db.rpc<Assigned | null>("assign_inquiry_as", {
        p_actor: actor, p_response: responseId, p_action: action, p_token_hashes: hashes,
      })) ?? { code: "unavailable" },
    assignShifts: async (actor, input, hashes) =>
      (await db.rpc<AssignedShifts | null>("assign_inquiry_shifts_as", {
        p_actor: actor, p_recipient: input.recipientId, p_project: input.projectId, p_responses: input.responseIds,
        p_action: input.action, p_token_hashes: hashes,
      })) ?? { code: "unavailable" },
    mailRows: (ids) => db.rpc<PlanningMailRow[]>("planning_mail_rows", { p_ids: ids }),
    askRows: (ids) => db.rpc<AskMailRow[]>("ask_mail_rows", { p_ids: ids }),
    markMailed: (id) => db.rpc<null>("reminder_emailed", { p_id: id }).then(() => undefined),
    send: loggedSender(brevoSender(Deno.env.get("MAIL_API_KEY"), Deno.env.get("MAIL_FROM")), db),
    origins: allowedOrigins(Deno.env.get("SITE_ORIGINS")),
    now: () => new Date(),
    pendingSignatures: (bookingId) => db.rpc<string[]>("pending_signature_requests", { p_booking: bookingId }),
    issueSignature: (requestId, hash) =>
      db.rpc<{ code: string; email?: string; title?: string; orgName?: string }>("issue_signature_token_as", {
        p_actor: null, p_request: requestId, p_token_hash: hash,
      }),
  }),
);
