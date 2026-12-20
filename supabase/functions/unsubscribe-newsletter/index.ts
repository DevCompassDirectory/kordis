// The entry of unsubscribe-newsletter in Deno. Secret at Supabase: SITE_ORIGINS.
import { createDb, rateLimitHit } from "../_shared/db.ts";
import { allowedOrigins } from "../_shared/http.ts";
import { handle } from "./handle.ts";

const db = createDb(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "");

Deno.serve((request) =>
  handle(request, {
    hit: rateLimitHit(db),
    run: (hash) => db.rpc<string>("newsletter_unsubscribe", { p_token_hash: hash }),
    origins: allowedOrigins(Deno.env.get("SITE_ORIGINS")),
    now: () => new Date(),
  }),
);
