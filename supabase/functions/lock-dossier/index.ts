// The entry of lock-dossier in Deno. Secrets at Supabase: MAIL_API_KEY, MAIL_FROM, SITE_ORIGINS.
// Deployed with the check of Supabase on the token: there is always a session.
import { createDb, rateLimitHit } from "../_shared/db.ts";
import { allowedOrigins } from "../_shared/http.ts";
import { brevoSender, loggedSender } from "../_shared/mail/send.ts";
import { sessionUser } from "../_shared/session.ts";
import { documentsStorage } from "../_shared/storage.ts";
import { type Attached, handle, type Locked } from "./handle.ts";

const url = Deno.env.get("SUPABASE_URL") ?? "";
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const db = createDb(url, serviceKey);

const storage = documentsStorage(url, serviceKey);

Deno.serve((request) =>
  handle(request, {
    getUser: sessionUser(url, serviceKey),
    hit: rateLimitHit(db),
    lock: (actor, dossierId) => db.rpc<Locked>("lock_dossier_as", { p_actor: actor, p_dossier: dossierId }),
    upload: storage.upload,
    attach: (actor, dossierId, path, hash, tokenHashValue, ip, userAgent, body) =>
      db.rpc<Attached>("attach_confirmation_as", {
        p_actor: actor,
        p_dossier: dossierId,
        p_file_path: path,
        p_file_hash: hash,
        p_token_hash: tokenHashValue,
        p_ip: ip,
        p_user_agent: userAgent,
        p_body: body,
      }),
    send: loggedSender(brevoSender(Deno.env.get("MAIL_API_KEY"), Deno.env.get("MAIL_FROM")), db),
    origins: allowedOrigins(Deno.env.get("SITE_ORIGINS")),
    now: () => new Date(),
  }),
);
