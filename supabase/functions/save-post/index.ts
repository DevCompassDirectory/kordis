// The entry of save-post in Deno. Secrets at Supabase: GITHUB_CONTENT_TOKEN (a fine-grained token for
// this one repository, only Contents), GITHUB_REPO and SITE_ORIGINS. Deployed with --no-verify-jwt, as
// invite-pilot: the function checks the session, the code and the flag itself.
import { createDb } from "../_shared/db.ts";
import { githubRepo } from "../_shared/github.ts";
import { allowedOrigins } from "../_shared/http.ts";
import { sessionUser } from "../_shared/session.ts";
import { handle } from "./handle.ts";

const url = Deno.env.get("SUPABASE_URL") ?? "";
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const db = createDb(url, serviceKey);

Deno.serve((request) =>
  handle(request, {
    getUser: sessionUser(url, serviceKey),
    isAdmin: async (actor) => (await db.rpc<boolean>("kordis_admin_check", { p_actor: actor })) === true,
    repo: githubRepo(Deno.env.get("GITHUB_REPO") ?? "DevCompassDirectory/kordis", Deno.env.get("GITHUB_CONTENT_TOKEN") ?? ""),
    origins: allowedOrigins(Deno.env.get("SITE_ORIGINS")),
  }),
);
