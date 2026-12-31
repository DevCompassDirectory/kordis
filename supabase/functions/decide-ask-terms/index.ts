// The entry of decide-ask-terms in Deno. Secrets at Supabase: SITE_ORIGINS.
// Deployed with the check of Supabase on the token: there is always a session.
import { createDb, rateLimitHit } from "../_shared/db.ts";
import { allowedOrigins } from "../_shared/http.ts";
import { sessionUser } from "../_shared/session.ts";
import { type Decided, handle } from "./handle.ts";

const url = Deno.env.get("SUPABASE_URL") ?? "";
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const db = createDb(url, serviceKey);

Deno.serve((request) =>
  handle(request, {
    getUser: sessionUser(url, serviceKey),
    hit: rateLimitHit(db),
    decide: async (actor, recipientId, accept) =>
      (await db.rpc<Decided | null>("decide_ask_terms_as", { p_actor: actor, p_recipient: recipientId, p_accept: accept })) ?? { code: "unavailable" },
    origins: allowedOrigins(Deno.env.get("SITE_ORIGINS")),
    now: () => new Date(),
  }),
);
