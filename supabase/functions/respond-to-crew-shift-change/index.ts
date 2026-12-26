// The entry of respond-to-crew-shift-change in Deno. Secrets at Supabase: MAIL_API_KEY, MAIL_FROM, SITE_ORIGINS.
// Deployed with the check of Supabase on the token: there is always a session.
import { createDb, rateLimitHit } from "../_shared/db.ts";
import type { CrewResult } from "../_shared/crew.ts";
import { allowedOrigins } from "../_shared/http.ts";
import type { CrewRequestMailRow } from "../_shared/mail/crewMails.ts";
import type { PlanningMailRow } from "../_shared/mail/planningMails.ts";
import { brevoSender, loggedSender } from "../_shared/mail/send.ts";
import { sessionUser } from "../_shared/session.ts";
import { makeHandle } from "./handle.ts";

const url = Deno.env.get("SUPABASE_URL") ?? "";
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const db = createDb(url, serviceKey);

const handle = makeHandle((actor, v) =>
  db.rpc<CrewResult>("respond_to_crew_shift_change", {
    p_actor: actor,
    p_request: v.requestId,
    p_shift: v.shiftId,
  }),
);

Deno.serve((request) =>
  handle(request, {
    getUser: sessionUser(url, serviceKey),
    hit: rateLimitHit(db),
    send: loggedSender(brevoSender(Deno.env.get("MAIL_API_KEY"), Deno.env.get("MAIL_FROM")), db),
    requestRows: (ids) => db.rpc<CrewRequestMailRow[]>("crew_request_mail_rows", { p_ids: ids }),
    // The proposal to a zzp'er on that shift, with Was and Wordt (shift_change_proposed, 0085).
    planningRows: (ids) => db.rpc<PlanningMailRow[]>("planning_mail_rows", { p_ids: ids }),
    markMailed: (id) => db.rpc<null>("reminder_emailed", { p_id: id }).then(() => undefined),
    origins: allowedOrigins(Deno.env.get("SITE_ORIGINS")),
    now: () => new Date(),
  }),
);
