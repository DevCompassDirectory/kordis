// The entry of respond-to-inquiry in Deno. Secrets at Supabase: MAIL_API_KEY, MAIL_FROM, SITE_ORIGINS.
// Deployed with the check of Supabase on the token: answering always needs a session (19-12).
import { createDb, rateLimitHit } from "../_shared/db.ts";
import { allowedOrigins } from "../_shared/http.ts";
import { brevoSender, loggedSender } from "../_shared/mail/send.ts";
import { sessionUser } from "../_shared/session.ts";
import { handle, refusedTerms, type Responded } from "./handle.ts";

const url = Deno.env.get("SUPABASE_URL") ?? "";
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const db = createDb(url, serviceKey);

/** As db.rpc, and the error body is read: a second agreement on one project is invalid_input, not unavailable. */
async function respond(actor: string, inquiryId: string, answers: unknown[]): Promise<Responded> {
  const response = await fetch(`${url}/rest/v1/rpc/respond_to_inquiry_as`, {
    method: "POST",
    headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ p_actor: actor, p_inquiry: inquiryId, p_answers: answers }),
  });
  if (!response.ok) {
    const refused = refusedTerms(await response.json().catch(() => null));
    if (refused) return refused;
    throw new Error(`database rpc/respond_to_inquiry_as: ${response.status}`);
  }
  return ((await response.json()) as Responded | null) ?? { code: "unavailable" };
}

Deno.serve((request) =>
  handle(request, {
    getUser: sessionUser(url, serviceKey),
    hit: rateLimitHit(db),
    respond,
    send: loggedSender(brevoSender(Deno.env.get("MAIL_API_KEY"), Deno.env.get("MAIL_FROM")), db),
    origins: allowedOrigins(Deno.env.get("SITE_ORIGINS")),
    now: () => new Date(),
  }),
);
