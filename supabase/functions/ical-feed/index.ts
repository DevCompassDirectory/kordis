// The entry of ical-feed in Deno. Secrets at Supabase: SITE_ORIGINS, for the links back to the app.
// Deployed with --no-verify-jwt: a calendar has no session, only the address.
import { createDb, rateLimitHit } from "../_shared/db.ts";
import { allowedOrigins, siteOrigin } from "../_shared/http.ts";
import type { Feed } from "../_shared/ical.ts";
import { handle } from "./handle.ts";

const db = createDb(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "");

Deno.serve((request) =>
  handle(request, {
    hit: rateLimitHit(db),
    feed: (hash) => db.rpc<Feed | null>("calendar_feed", { p_token_hash: hash }),
    origin: siteOrigin(null, allowedOrigins(Deno.env.get("SITE_ORIGINS"))),
    now: () => new Date(),
  }),
);
