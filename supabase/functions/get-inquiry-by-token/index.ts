// The entry of get-inquiry-by-token in Deno. Secrets at Supabase: SITE_ORIGINS.
// Deployed with --no-verify-jwt: whoever opens the link may have no session. With one, the function
// reads it itself.
import { createDb, rateLimitHit } from "../_shared/db.ts";
import { allowedOrigins } from "../_shared/http.ts";
import { sessionUser } from "../_shared/session.ts";
import { handle, type InquiryByToken } from "./handle.ts";

const url = Deno.env.get("SUPABASE_URL") ?? "";
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const db = createDb(url, serviceKey);

Deno.serve((request) =>
  handle(request, {
    hit: rateLimitHit(db),
    getUser: sessionUser(url, serviceKey),
    view: (hash, userId) => db.rpc<InquiryByToken>("get_inquiry_by_token", { p_token_hash: hash, p_user: userId }),
    origins: allowedOrigins(Deno.env.get("SITE_ORIGINS")),
    now: () => new Date(),
  }),
);
