// The entry of post-conversation-message in Deno. Secrets at Supabase: MAIL_API_KEY, MAIL_FROM, SITE_ORIGINS.
// Deployed with the check of Supabase on the token: there is always a session.
import { createDb, rateLimitHit } from "../_shared/db.ts";
import type { ConversationResult } from "../_shared/conversation.ts";
import { allowedOrigins } from "../_shared/http.ts";
import type { ConversationMailRow } from "../_shared/mail/messageMails.ts";
import { brevoSender, loggedSender } from "../_shared/mail/send.ts";
import { sessionUser } from "../_shared/session.ts";
import { makeHandle } from "./handle.ts";

const url = Deno.env.get("SUPABASE_URL") ?? "";
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const db = createDb(url, serviceKey);

const handle = makeHandle((actor, v) =>
  db.rpc<ConversationResult>("post_conversation_message", { p_actor: actor, p_conversation: v.conversationId, p_body: v.body }),
);

Deno.serve((request) =>
  handle(request, {
    getUser: sessionUser(url, serviceKey),
    hit: rateLimitHit(db),
    send: loggedSender(brevoSender(Deno.env.get("MAIL_API_KEY"), Deno.env.get("MAIL_FROM")), db),
    mailRows: (ids) => db.rpc<ConversationMailRow[]>("conversation_mail_rows", { p_ids: ids }),
    markMailed: (id) => db.rpc<null>("reminder_emailed", { p_id: id }).then(() => undefined),
    origins: allowedOrigins(Deno.env.get("SITE_ORIGINS")),
    now: () => new Date(),
  }),
);
