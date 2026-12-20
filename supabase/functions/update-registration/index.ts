// The entry of update-registration in Deno. Secret at Supabase: SITE_ORIGINS. Deployed with the check of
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
    update: async (args) =>
      (await db.rpc<string>("registration_update", {
        p_actor: args.actor,
        p_org: args.orgId,
        p_country: args.countryCode,
        p_kind: args.kind,
        p_number: args.number,
        p_trade_register: args.tradeRegisterNumber,
        p_vat: args.vatNumber,
      })) ?? "unavailable",
    origins: allowedOrigins(Deno.env.get("SITE_ORIGINS")),
    now: () => new Date(),
  }),
);
