// The entry of confirm-planning in Deno. Secrets at Supabase: MAIL_API_KEY, MAIL_FROM, SITE_ORIGINS.
// Deployed with the check of Supabase on the token: there is always a session.
import { createDb, rateLimitHit } from "../_shared/db.ts";
import { allowedOrigins } from "../_shared/http.ts";
import { brevoSender, loggedSender } from "../_shared/mail/send.ts";
import type { AskMailRow } from "../_shared/mail/askMails.ts";
import type { CrewRequestMailRow } from "../_shared/mail/crewMails.ts";
import type { PlanningMailRow } from "../_shared/mail/planningMails.ts";
import type { PlanningResult } from "../_shared/planning.ts";
import { sessionUser } from "../_shared/session.ts";
import { makeHandle } from "./handle.ts";

declare const EdgeRuntime: { waitUntil: (promise: Promise<unknown>) => void };

const url = Deno.env.get("SUPABASE_URL") ?? "";
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const db = createDb(url, serviceKey);

const handle = makeHandle(
  (actor, v) => db.rpc<PlanningResult>("confirm_planning", { p_actor: actor, p_project: v.projectId, p_assignments: v.assignmentIds ?? null }),
  {
    pendingSignatures: (bookingId) => db.rpc<string[]>("pending_signature_requests", { p_booking: bookingId }),
    issueSignature: (requestId, hash) =>
      db.rpc<{ code: string; email?: string; title?: string; orgName?: string }>("issue_signature_token_as", {
        p_actor: null, p_request: requestId, p_token_hash: hash,
      }),
  },
);

Deno.serve((request) =>
  handle(request, {
    getUser: sessionUser(url, serviceKey),
    hit: rateLimitHit(db),
    send: loggedSender(brevoSender(Deno.env.get("MAIL_API_KEY"), Deno.env.get("MAIL_FROM")), db),
    mailRows: (ids) => db.rpc<PlanningMailRow[]>("planning_mail_rows", { p_ids: ids }),
    // Dit keer niet for whoever is not needed, and a name of a supplier that goes back.
    askRows: (ids) => db.rpc<AskMailRow[]>("ask_mail_rows", { p_ids: ids }),
    crewRows: (ids) => db.rpc<CrewRequestMailRow[]>("crew_request_mail_rows", { p_ids: ids }),
    markMailed: (id) => db.rpc<null>("reminder_emailed", { p_id: id }).then(() => undefined),
    waitUntil: (promise) => EdgeRuntime.waitUntil(promise),
    origins: allowedOrigins(Deno.env.get("SITE_ORIGINS")),
    now: () => new Date(),
  }),
);
