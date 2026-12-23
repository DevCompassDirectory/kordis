// The entry of send-inquiry in Deno. Secrets at Supabase: MAIL_API_KEY, MAIL_FROM, SITE_ORIGINS.
// Deployed with the check of Supabase on the token: there is always a session.
import { createDb, rateLimitHit } from "../_shared/db.ts";
import { allowedOrigins } from "../_shared/http.ts";
import { brevoSender, loggedSender } from "../_shared/mail/send.ts";
import { sessionUser } from "../_shared/session.ts";
import { handle, type Sent } from "./handle.ts";

const url = Deno.env.get("SUPABASE_URL") ?? "";
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const db = createDb(url, serviceKey);

Deno.serve((request) =>
  handle(request, {
    getUser: sessionUser(url, serviceKey),
    hit: rateLimitHit(db),
    recipientIds: async (actor, inquiryId) =>
      (await db.rpc<string[] | null>("inquiry_recipient_ids_as", { p_actor: actor, p_inquiry: inquiryId })) ?? [],
    sendInquiry: async (actor, inquiryId, tokens) =>
      (await db.rpc<Sent | null>("send_inquiry_as", { p_actor: actor, p_inquiry: inquiryId, p_tokens: tokens })) ?? { code: "unavailable" },
    send: loggedSender(brevoSender(Deno.env.get("MAIL_API_KEY"), Deno.env.get("MAIL_FROM")), db),
    origins: allowedOrigins(Deno.env.get("SITE_ORIGINS")),
    now: () => new Date(),
  }),
);
