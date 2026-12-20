// The entry of verify-registration in Deno. Secrets at Supabase: KVK_API_KEY (once the link with the KvK
// is there; without it every check says the KvK cannot be reached), KVK_API_URL (only for the test
// environment of the KvK), SITE_ORIGINS. Deployed with the check of Supabase on the token.
import { createDb, rateLimitHit } from "../_shared/db.ts";
import { allowedOrigins } from "../_shared/http.ts";
import { kvkLookup, kvkProductionBase } from "../_shared/kvk.ts";
import { sessionUser } from "../_shared/session.ts";
import { type CheckStart, handle } from "./handle.ts";

const url = Deno.env.get("SUPABASE_URL") ?? "";
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const db = createDb(url, serviceKey);
const first = <T>(value: T | T[] | null): T | null => (Array.isArray(value) ? (value[0] ?? null) : value);

Deno.serve((request) =>
  handle(request, {
    getUser: sessionUser(url, serviceKey),
    hit: rateLimitHit(db),
    start: async (actor, orgId) =>
      first(await db.rpc<CheckStart | CheckStart[]>("registration_check_start", { p_actor: actor, p_org: orgId })) ?? { code: "unavailable", number: null },
    cancel: async (orgId) => {
      await db.rpc("registration_check_cancel", { p_org: orgId });
    },
    verified: async (orgId, number) => (await db.rpc<string | null>("registration_verified", { p_org: orgId, p_number: number })) ?? null,
    lookup: kvkLookup(Deno.env.get("KVK_API_KEY"), Deno.env.get("KVK_API_URL") || kvkProductionBase),
    origins: allowedOrigins(Deno.env.get("SITE_ORIGINS")),
    now: () => new Date(),
  }),
);
