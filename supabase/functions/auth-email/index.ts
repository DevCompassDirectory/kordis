// The entry of auth-email in Deno. Secrets at Supabase: SEND_EMAIL_HOOK_SECRET (from Authentication ›
// Hooks), MAIL_API_KEY, MAIL_FROM, SITE_ORIGINS. Deployed with --no-verify-jwt: Supabase Auth signs the
// call itself, and handle.ts checks that signature.
import { createDb } from "../_shared/db.ts";
import { allowedOrigins } from "../_shared/http.ts";
import { brevoSender, loggedSender } from "../_shared/mail/send.ts";
import { handle } from "./handle.ts";

const db = createDb(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "");

Deno.serve((request) =>
  handle(request, {
    secret: Deno.env.get("SEND_EMAIL_HOOK_SECRET"),
    send: loggedSender(brevoSender(Deno.env.get("MAIL_API_KEY"), Deno.env.get("MAIL_FROM")), db),
    origins: allowedOrigins(Deno.env.get("SITE_ORIGINS")),
    now: () => new Date(),
  }),
);
