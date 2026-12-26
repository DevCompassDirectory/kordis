// The entry of set-crew-role-link in Deno. Secrets at Supabase: MAIL_API_KEY, MAIL_FROM, SITE_ORIGINS.
// Deployed with the check of Supabase on the token: there is always a session.
import { createDb, rateLimitHit } from "../_shared/db.ts";
import type { CrewResult } from "../_shared/crew.ts";
import { allowedOrigins } from "../_shared/http.ts";
import type { CrewRequestMailRow } from "../_shared/mail/crewMails.ts";
import { brevoSender, loggedSender } from "../_shared/mail/send.ts";
import { sessionUser } from "../_shared/session.ts";
import { makeHandle } from "./handle.ts";

const url = Deno.env.get("SUPABASE_URL") ?? "";
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const db = createDb(url, serviceKey);

const handle = makeHandle((actor, v) =>
  db.rpc<CrewResult>("set_crew_role_link", {
    p_actor: actor,
    p_supplier_org: v.supplierOrgId,
    p_client_role: v.clientRoleId,
    p_own_role: v.ownRoleId,
  }),
);

Deno.serve((request) =>
  handle(request, {
    getUser: sessionUser(url, serviceKey),
    hit: rateLimitHit(db),
    send: loggedSender(brevoSender(Deno.env.get("MAIL_API_KEY"), Deno.env.get("MAIL_FROM")), db),
    requestRows: (ids) => db.rpc<CrewRequestMailRow[]>("crew_request_mail_rows", { p_ids: ids }),
    markMailed: (id) => db.rpc<null>("reminder_emailed", { p_id: id }).then(() => undefined),
    origins: allowedOrigins(Deno.env.get("SITE_ORIGINS")),
    now: () => new Date(),
  }),
);
