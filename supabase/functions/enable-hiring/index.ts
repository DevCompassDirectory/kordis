// The entry of enable-hiring in Deno. Secret at Supabase: SITE_ORIGINS. Deployed with the check of
// Supabase on the token: there is always a session.
import { createDb, rateLimitHit } from "../_shared/db.ts";
import { allowedOrigins } from "../_shared/http.ts";
import { sessionUser } from "../_shared/session.ts";
import { handle } from "./handle.ts";

const url = Deno.env.get("SUPABASE_URL") ?? "";
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const db = createDb(url, serviceKey);

Deno.serve((request) =>
  handle(request, {
    getUser: sessionUser(url, serviceKey),
    hit: rateLimitHit(db),
    enable: async (args) =>
      (await db.rpc<string>("hiring_enable", { p_actor: args.actor, p_org: args.orgId, p_dpa_version: args.dpaVersion, p_ip: args.ip })) ?? "unavailable",
    origins: allowedOrigins(Deno.env.get("SITE_ORIGINS")),
    now: () => new Date(),
  }),
);
