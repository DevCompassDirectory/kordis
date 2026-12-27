// The entry of add-ask-recipients in Deno. Secrets at Supabase: MAIL_API_KEY, MAIL_FROM, SITE_ORIGINS.
// Deployed with the check of Supabase on the token: there is always a session.
import { createDb, rateLimitHit } from "../_shared/db.ts";
import { allowedOrigins } from "../_shared/http.ts";
import { brevoSender, loggedSender } from "../_shared/mail/send.ts";
import { sessionUser } from "../_shared/session.ts";
import type { RecipientLines } from "../send-ask/handle.ts";
import { type Added, handle } from "./handle.ts";

const url = Deno.env.get("SUPABASE_URL") ?? "";
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const db = createDb(url, serviceKey);

Deno.serve((request) =>
  handle(request, {
    getUser: sessionUser(url, serviceKey),
    hit: rateLimitHit(db),
    add: async (actor, inquiryId, people, tokens) =>
      (await db.rpc<Added | null>("add_ask_recipients_as", { p_actor: actor, p_inquiry: inquiryId, p_people: people, p_tokens: tokens }))
        ?? { code: "unavailable" },
    recipientLines: async (inquiryId) => (await db.rpc<RecipientLines[] | null>("ask_recipient_lines", { p_inquiry: inquiryId })) ?? [],
    send: loggedSender(brevoSender(Deno.env.get("MAIL_API_KEY"), Deno.env.get("MAIL_FROM")), db),
    origins: allowedOrigins(Deno.env.get("SITE_ORIGINS")),
    now: () => new Date(),
  }),
);
