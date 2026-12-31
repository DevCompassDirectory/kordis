// The entry of copy-shifts in Deno. Secrets at Supabase: SITE_ORIGINS. With the check of Supabase on the token.
import { createDb, rateLimitHit } from "../_shared/db.ts";
import { allowedOrigins } from "../_shared/http.ts";
import type { PlanningResult } from "../_shared/planning.ts";
import { sessionUser } from "../_shared/session.ts";
import { makeHandle } from "./handle.ts";

declare const EdgeRuntime: { waitUntil: (promise: Promise<unknown>) => void };

const url = Deno.env.get("SUPABASE_URL") ?? "";
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const db = createDb(url, serviceKey);

const handle = makeHandle((actor, v) => db.rpc<PlanningResult>("copy_shifts", { p_actor: actor, p_shifts: v.shiftIds, p_days: v.days }));

Deno.serve((request) =>
  handle(request, {
    getUser: sessionUser(url, serviceKey),
    hit: rateLimitHit(db),
    send: async () => ({ sent: false, error: "no mail" }),
    mailRows: async () => [],
    waitUntil: (promise) => EdgeRuntime.waitUntil(promise),
    origins: allowedOrigins(Deno.env.get("SITE_ORIGINS")),
    now: () => new Date(),
  }),
);
