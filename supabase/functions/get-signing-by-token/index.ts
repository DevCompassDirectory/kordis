// The entry of get-signing-by-token in Deno. Secrets at Supabase: SITE_ORIGINS.
// Deployed with --no-verify-jwt: whoever opens the link needs no account.
import { createDb, rateLimitHit } from "../_shared/db.ts";
import { allowedOrigins } from "../_shared/http.ts";
import { documentsStorage } from "../_shared/storage.ts";
import { handle, type SigningByToken } from "./handle.ts";

const url = Deno.env.get("SUPABASE_URL") ?? "";
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const db = createDb(url, serviceKey);
const storage = documentsStorage(url, serviceKey);

Deno.serve((request) =>
  handle(request, {
    hit: rateLimitHit(db),
    view: (hash) => db.rpc<SigningByToken>("get_signing_by_token", { p_token_hash: hash }),
    signUrl: storage.signUrl,
    origins: allowedOrigins(Deno.env.get("SITE_ORIGINS")),
    now: () => new Date(),
  }),
);
