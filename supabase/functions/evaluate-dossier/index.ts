// The entry of evaluate-dossier in Deno. Secrets at Supabase: SITE_ORIGINS.
// Deployed with the check of Supabase on the token: there is always a session.
import { createDb, rateLimitHit } from "../_shared/db.ts";
import { allowedOrigins } from "../_shared/http.ts";
import { sessionUser } from "../_shared/session.ts";
import { type Evaluated, handle } from "./handle.ts";

const url = Deno.env.get("SUPABASE_URL") ?? "";
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const db = createDb(url, serviceKey);
const first = <T>(value: T | T[] | null): T | null => (Array.isArray(value) ? (value[0] ?? null) : value);
const none: Evaluated = { code: "unavailable", dossier_id: null, booking_id: null, project_id: null, missing: null };

Deno.serve((request) =>
  handle(request, {
    getUser: sessionUser(url, serviceKey),
    hit: rateLimitHit(db),
    evaluate: async (actor, dossierId) =>
      first(await db.rpc<Evaluated | Evaluated[]>("evaluate_dossier_as", { p_actor: actor, p_dossier: dossierId })) ?? none,
    origins: allowedOrigins(Deno.env.get("SITE_ORIGINS")),
    now: () => new Date(),
  }),
);
