// The entry of request-agreement-signature in Deno. Secrets at Supabase: MAIL_API_KEY, MAIL_FROM, SITE_ORIGINS.
// Deployed with the check of Supabase on the token: there is always a session.
import { createDb, rateLimitHit } from "../_shared/db.ts";
import { allowedOrigins } from "../_shared/http.ts";
import { brevoSender, loggedSender } from "../_shared/mail/send.ts";
import { sessionUser } from "../_shared/session.ts";
import { documentsStorage } from "../_shared/storage.ts";
import { type Attached, handle, type Prepared } from "./handle.ts";

const url = Deno.env.get("SUPABASE_URL") ?? "";
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const db = createDb(url, serviceKey);

Deno.serve((request) =>
  handle(request, {
    getUser: sessionUser(url, serviceKey),
    hit: rateLimitHit(db),
    prepare: (actor, agreementId) => db.rpc<Prepared>("prepare_agreement_signature_as", { p_actor: actor, p_agreement: agreementId }),
    upload: documentsStorage(url, serviceKey).upload,
    attach: (actor, agreementId, path, hash, body, tokenHashValue) =>
      db.rpc<Attached>("attach_agreement_document_as", {
        p_actor: actor,
        p_agreement: agreementId,
        p_file_path: path,
        p_file_hash: hash,
        p_body: body,
        p_token_hash: tokenHashValue,
      }),
    send: loggedSender(brevoSender(Deno.env.get("MAIL_API_KEY"), Deno.env.get("MAIL_FROM")), db),
    origins: allowedOrigins(Deno.env.get("SITE_ORIGINS")),
    now: () => new Date(),
  }),
);
