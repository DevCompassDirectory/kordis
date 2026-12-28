// The entry of send-ask in Deno. Secrets at Supabase: MAIL_API_KEY, MAIL_FROM, SITE_ORIGINS.
// Deployed with the check of Supabase on the token: there is always a session.
import { createDb, rateLimitHit } from "../_shared/db.ts";
import { allowedOrigins } from "../_shared/http.ts";
import type { CrewRequestMailRow } from "../_shared/mail/crewMails.ts";
import type { AskMailRow } from "../_shared/mail/askMails.ts";
import { brevoSender, loggedSender } from "../_shared/mail/send.ts";
import { sessionUser } from "../_shared/session.ts";
import { handle, type RecipientLines, type Sent } from "./handle.ts";

const url = Deno.env.get("SUPABASE_URL") ?? "";
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const db = createDb(url, serviceKey);

Deno.serve((request) =>
  handle(request, {
    getUser: sessionUser(url, serviceKey),
    hit: rateLimitHit(db),
    recipientIds: async (actor, inquiryId) =>
      (await db.rpc<string[] | null>("inquiry_recipient_ids_as", { p_actor: actor, p_inquiry: inquiryId })) ?? [],
    sendAsk: async (actor, inquiryId, tokens) =>
      (await db.rpc<Sent | null>("send_or_merge_inquiry_as", { p_actor: actor, p_inquiry: inquiryId, p_tokens: tokens })) ?? { code: "unavailable" },
    recipientLines: async (inquiryId) => (await db.rpc<RecipientLines[] | null>("ask_recipient_lines", { p_inquiry: inquiryId })) ?? [],
    askRows: (ids) => db.rpc<AskMailRow[]>("ask_mail_rows", { p_ids: ids }),
    requestRows: (ids) => db.rpc<CrewRequestMailRow[]>("crew_request_mail_rows", { p_ids: ids }),
    markMailed: (id) => db.rpc<null>("reminder_emailed", { p_id: id }).then(() => undefined),
    send: loggedSender(brevoSender(Deno.env.get("MAIL_API_KEY"), Deno.env.get("MAIL_FROM")), db),
    origins: allowedOrigins(Deno.env.get("SITE_ORIGINS")),
    now: () => new Date(),
  }),
);
