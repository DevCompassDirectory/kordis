// The entry of submit-signature in Deno. Secrets at Supabase: MAIL_API_KEY, MAIL_FROM, SITE_ORIGINS.
// Deployed with --no-verify-jwt: with the link there is no session. With a request, the function reads the
// session itself.
import { createDb, rateLimitHit } from "../_shared/db.ts";
import { allowedOrigins } from "../_shared/http.ts";
import { brevoSender, loggedSender } from "../_shared/mail/send.ts";
import { sessionUser } from "../_shared/session.ts";
import { documentsStorage } from "../_shared/storage.ts";
import type { PlanningMailRow } from "../_shared/mail/planningMails.ts";
import { type Declined, handle, type Signed } from "./handle.ts";

const url = Deno.env.get("SUPABASE_URL") ?? "";
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const db = createDb(url, serviceKey);

declare const EdgeRuntime: { waitUntil: (promise: Promise<unknown>) => void };

Deno.serve((request) =>
  handle(request, {
    hit: rateLimitHit(db),
    getUser: sessionUser(url, serviceKey),
    sign: (actor, hash, requestId, name, documentHash, ip, userAgent) =>
      db.rpc<Signed>("submit_signature_as", {
        p_actor: actor,
        p_token_hash: hash,
        p_request: requestId,
        p_name: name,
        p_document_hash: documentHash,
        p_ip: ip,
        p_user_agent: userAgent,
      }),
    decline: (actor, hash, requestId, reason) =>
      db.rpc<Declined>("decline_signature_as", { p_actor: actor, p_token_hash: hash, p_request: requestId, p_reason: reason }),
    attachCopy: (documentId, path) => db.rpc<string>("attach_signed_copy_as", { p_document: documentId, p_path: path }),
    storage: documentsStorage(url, serviceKey),
    send: loggedSender(brevoSender(Deno.env.get("MAIL_API_KEY"), Deno.env.get("MAIL_FROM")), db),
    mailRows: (ids) => db.rpc<PlanningMailRow[]>("planning_mail_rows", { p_ids: ids }),
    markMailed: (id) => db.rpc<null>("reminder_emailed", { p_id: id }).then(() => undefined),
    waitUntil: (promise) => EdgeRuntime.waitUntil(promise),
    origins: allowedOrigins(Deno.env.get("SITE_ORIGINS")),
    now: () => new Date(),
  }),
);
