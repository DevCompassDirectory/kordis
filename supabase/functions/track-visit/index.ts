// The entry of track-visit in Deno. Secret at Supabase: SITE_ORIGINS. SUPABASE_URL and
// SUPABASE_SERVICE_ROLE_KEY are given to every function by Supabase itself.
import { createDb, rateLimitHit } from "../_shared/db.ts";
import { allowedOrigins } from "../_shared/http.ts";
import { handle } from "./handle.ts";

const db = createDb(
  Deno.env.get("SUPABASE_URL") ?? "",
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
);
const origins = allowedOrigins(Deno.env.get("SITE_ORIGINS"));

Deno.serve((request) =>
  handle(request, {
    hit: rateLimitHit(db),
    insert: async (row) => {
      await db.insert("page_views", row);
    },
    origins,
    ownHosts: origins.map((origin) => new URL(origin).hostname),
    now: () => new Date(),
  }),
);
