// The entry of request-signature in Deno. Secrets at Supabase: MAIL_API_KEY, MAIL_FROM, SITE_ORIGINS.
// Deployed with the check of Supabase on the token: there is always a session.
import { createDb, rateLimitHit } from "../_shared/db.ts";
import { allowedOrigins } from "../_shared/http.ts";
import { brevoSender, loggedSender } from "../_shared/mail/send.ts";
import { sessionUser } from "../_shared/session.ts";
import { documentsStorage } from "../_shared/storage.ts";
import { type Added, handle, type Issued } from "./handle.ts";

const url = Deno.env.get("SUPABASE_URL") ?? "";
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const db = createDb(url, serviceKey);
const storage = documentsStorage(url, serviceKey);

Deno.serve((request) =>
  handle(request, {
    getUser: sessionUser(url, serviceKey),
    hit: rateLimitHit(db),
    download: (path) => storage.download(path),
    add: (actor, projectId, title, path, hash, sign, role) =>
      db.rpc<Added>("add_project_document_as", {
        p_actor: actor, p_project: projectId, p_title: title, p_file_path: path, p_file_hash: hash, p_sign: sign, p_role: role,
      }),
    issue: (actor, requestId, hash) => db.rpc<Issued>("issue_signature_token_as", { p_actor: actor, p_request: requestId, p_token_hash: hash }),
    send: loggedSender(brevoSender(Deno.env.get("MAIL_API_KEY"), Deno.env.get("MAIL_FROM")), db),
    origins: allowedOrigins(Deno.env.get("SITE_ORIGINS")),
    now: () => new Date(),
  }),
);
