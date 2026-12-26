// The entry of start-conversation in Deno. Secrets at Supabase: SITE_ORIGINS.
// Deployed with the check of Supabase on the token: there is always a session.
import { createDb, rateLimitHit } from "../_shared/db.ts";
import type { ConversationResult } from "../_shared/conversation.ts";
import { allowedOrigins } from "../_shared/http.ts";
import { sessionUser } from "../_shared/session.ts";
import { makeHandle } from "./handle.ts";

const url = Deno.env.get("SUPABASE_URL") ?? "";
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const db = createDb(url, serviceKey);

const handle = makeHandle((actor, v) =>
  db.rpc<ConversationResult>("start_conversation", { p_actor: actor, p_org: v.orgId, p_kind: v.kind, p_with: v.withId }),
);

Deno.serve((request) =>
  handle(request, {
    getUser: sessionUser(url, serviceKey),
    hit: rateLimitHit(db),
    // start-conversation sends no mail.
    send: async () => ({ sent: false }),
    mailRows: async () => [],
    markMailed: async () => undefined,
    origins: allowedOrigins(Deno.env.get("SITE_ORIGINS")),
    now: () => new Date(),
  }),
);
