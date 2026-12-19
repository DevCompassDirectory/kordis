// The entry of submit-contact in Deno: reads the secrets and hands everything to handle.ts.
// Secrets at Supabase (ARCHITECTUUR 3.5): MAIL_API_KEY, MAIL_FROM, CONTACT_TO, SITE_ORIGINS.
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are given to every function by Supabase itself.
import { createDb, rateLimitHit } from "../_shared/db.ts";
import { allowedOrigins } from "../_shared/http.ts";
import { brevoSender, loggedSender } from "../_shared/mail/send.ts";
import { handle } from "./handle.ts";

const db = createDb(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "");

Deno.serve((request) =>
  handle(request, {
    hit: rateLimitHit(db),
    insert: (table, row) => db.insert<{ id: string }>(table, row),
    send: loggedSender(brevoSender(Deno.env.get("MAIL_API_KEY"), Deno.env.get("MAIL_FROM")), db),
    contactTo: Deno.env.get("CONTACT_TO"),
    origins: allowedOrigins(Deno.env.get("SITE_ORIGINS")),
    now: () => new Date(),
  }),
);
