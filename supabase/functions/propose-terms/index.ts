// The entry of propose-terms in Deno. Secrets at Supabase: MAIL_API_KEY, MAIL_FROM, SITE_ORIGINS.
// Deployed with the check of Supabase on the token: there is always a session.
import { createDb, rateLimitHit } from "../_shared/db.ts";
import { allowedOrigins } from "../_shared/http.ts";
import { brevoSender, loggedSender } from "../_shared/mail/send.ts";
import { sessionUser } from "../_shared/session.ts";
import { handle, isJob, type ProposeInput, type Proposed } from "./handle.ts";

const url = Deno.env.get("SUPABASE_URL") ?? "";
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const db = createDb(url, serviceKey);
const first = <T>(value: T | T[] | null): T | null => (Array.isArray(value) ? (value[0] ?? null) : value);
const none: Proposed = { code: "unavailable", connection_id: null, recipient_side: null, recipients: null, sender_name: null };

Deno.serve((request) =>
  handle(request, {
    getUser: sessionUser(url, serviceKey),
    hit: rateLimitHit(db),
    call: async (actor, raw) => {
      const input = raw as ProposeInput;
      if (isJob(input)) {
        const job = first(await db.rpc<Proposed | Proposed[]>("propose_job_terms", {
          p_actor: actor,
          p_booking: input.bookingId,
          p_terms: input.terms ?? null,
          p_agreement: input.agreementId ?? null,
          p_note: input.note ?? null,
        }));
        return job ? { ...job, connection_id: null, recipient_side: null } : none;
      }
      return (
        first(await db.rpc<Proposed | Proposed[]>("propose_standing_terms", {
          p_actor: actor,
          p_connection: "connectionId" in input ? (input.connectionId ?? null) : null,
          p_agreement: input.agreementId ?? null,
          p_name: input.name ?? null,
          p_effective_from: input.effectiveFrom ?? null,
          p_terms: input.terms ?? null,
          p_own_terms: input.ownTermsId ?? null,
          p_supersedes: input.supersedesId ?? null,
          p_note: input.note ?? null,
          p_work_roles: "workRoleIds" in input ? (input.workRoleIds ?? null) : null,
        })) ?? none
      );
    },
    send: loggedSender(brevoSender(Deno.env.get("MAIL_API_KEY"), Deno.env.get("MAIL_FROM")), db),
    origins: allowedOrigins(Deno.env.get("SITE_ORIGINS")),
    now: () => new Date(),
  }),
);
