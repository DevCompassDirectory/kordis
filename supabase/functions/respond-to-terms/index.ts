// The entry of respond-to-terms in Deno. Secrets at Supabase: MAIL_API_KEY, MAIL_FROM, SITE_ORIGINS.
// Deployed with the check of Supabase on the token: there is always a session.
import { createDb, rateLimitHit } from "../_shared/db.ts";
import { allowedOrigins } from "../_shared/http.ts";
import { brevoSender, loggedSender } from "../_shared/mail/send.ts";
import { sessionUser } from "../_shared/session.ts";
import { handle, type RespondInput, type Responded } from "./handle.ts";

const url = Deno.env.get("SUPABASE_URL") ?? "";
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const db = createDb(url, serviceKey);
const first = <T>(value: T | T[] | null): T | null => (Array.isArray(value) ? (value[0] ?? null) : value);
const none: Responded = { code: "unavailable", connection_id: null, recipient_side: null, recipients: null, responder_name: null };

Deno.serve((request) =>
  handle(request, {
    getUser: sessionUser(url, serviceKey),
    hit: rateLimitHit(db),
    call: async (actor, raw) => {
      const input = raw as RespondInput;
      if (input.kind === "job") {
        const job = first(await db.rpc<Responded | Responded[]>("respond_job_terms", {
          p_actor: actor,
          p_proposal: input.proposalId,
          p_action: input.action,
        }));
        return job ? { ...job, connection_id: null, recipient_side: null, recipients: [] } : none;
      }
      const result = first(await db.rpc<Responded | Responded[]>("respond_standing_terms", {
        p_actor: actor,
        p_proposal: input.proposalId,
        p_action: input.action,
      })) ?? none;
      // Afwijzen has no mail (TEKSTEN-MAILS): only akkoord tells the proposer by mail.
      return input.action === "accept" ? result : { ...result, recipients: [] };
    },
    send: loggedSender(brevoSender(Deno.env.get("MAIL_API_KEY"), Deno.env.get("MAIL_FROM")), db),
    origins: allowedOrigins(Deno.env.get("SITE_ORIGINS")),
    now: () => new Date(),
  }),
);
