// The entry of propose-crew-agreement in Deno. Secrets at Supabase: MAIL_API_KEY, MAIL_FROM, SITE_ORIGINS.
// Deployed with the check of Supabase on the token: there is always a session.
import { createDb, rateLimitHit } from "../_shared/db.ts";
import type { CrewResult } from "../_shared/crew.ts";
import { allowedOrigins } from "../_shared/http.ts";
import type { CrewMailRow } from "../_shared/mail/crewMails.ts";
import { brevoSender, loggedSender } from "../_shared/mail/send.ts";
import { sessionUser } from "../_shared/session.ts";
import { makeHandle } from "./handle.ts";

const url = Deno.env.get("SUPABASE_URL") ?? "";
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const db = createDb(url, serviceKey);

const handle = makeHandle((actor, v) =>
  db.rpc<CrewResult>("propose_crew_agreement", {
    p_actor: actor,
    p_connection: v.connectionId ?? null,
    p_agreement: v.agreementId ?? null,
    p_supersedes: v.supersedesId ?? null,
    p_valid_from: v.validFrom,
    p_valid_until: v.validUntil,
    p_rates: v.rates,
    p_surcharges: v.surcharges ?? null,
    p_note: v.note ?? null,
  }),
);

Deno.serve((request) =>
  handle(request, {
    getUser: sessionUser(url, serviceKey),
    hit: rateLimitHit(db),
    send: loggedSender(brevoSender(Deno.env.get("MAIL_API_KEY"), Deno.env.get("MAIL_FROM")), db),
    mailRows: (ids) => db.rpc<CrewMailRow[]>("crew_mail_rows", { p_ids: ids }),
    markMailed: (id) => db.rpc<null>("reminder_emailed", { p_id: id }).then(() => undefined),
    origins: allowedOrigins(Deno.env.get("SITE_ORIGINS")),
    now: () => new Date(),
  }),
);
