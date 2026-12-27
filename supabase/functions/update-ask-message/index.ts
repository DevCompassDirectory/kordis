// The entry of update-ask-message in Deno. Secrets at Supabase: SITE_ORIGINS.
// Deployed with the check of Supabase on the token: there is always a session.
import { createDb, rateLimitHit } from "../_shared/db.ts";
import { allowedOrigins } from "../_shared/http.ts";
import { sessionUser } from "../_shared/session.ts";
import { handle, type MessageUpdated } from "./handle.ts";

const url = Deno.env.get("SUPABASE_URL") ?? "";
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const db = createDb(url, serviceKey);

Deno.serve((request) =>
  handle(request, {
    getUser: sessionUser(url, serviceKey),
    hit: rateLimitHit(db),
    update: async (actor, inquiryId, message, feedbackBy) =>
      (await db.rpc<MessageUpdated | null>("update_ask_message_as", {
        p_actor: actor, p_inquiry: inquiryId, p_message: message, p_feedback_by: feedbackBy,
      })) ?? { code: "unavailable" },
    origins: allowedOrigins(Deno.env.get("SITE_ORIGINS")),
    now: () => new Date(),
  }),
);
