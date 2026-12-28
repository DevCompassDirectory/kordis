// The entry of delete-project in Deno. Secrets at Supabase: SITE_ORIGINS.
// Deployed with the check of Supabase on the token: there is always a session.
import { createDb, rateLimitHit } from "../_shared/db.ts";
import { allowedOrigins } from "../_shared/http.ts";
import { sessionUser } from "../_shared/session.ts";
import { documentsStorage } from "../_shared/storage.ts";
import { type Deleted, handle } from "./handle.ts";

const url = Deno.env.get("SUPABASE_URL") ?? "";
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const db = createDb(url, serviceKey);
const storage = documentsStorage(url, serviceKey);
const first = <T>(value: T | T[] | null): T | null => (Array.isArray(value) ? (value[0] ?? null) : value);

Deno.serve((request) =>
  handle(request, {
    getUser: sessionUser(url, serviceKey),
    hit: rateLimitHit(db),
    remove: async (actor, projectId, name) =>
      first(await db.rpc<Deleted | Deleted[]>("delete_project_as", { p_actor: actor, p_project: projectId, p_name: name })) ?? { code: "unavailable" },
    removeFiles: (paths) => storage.remove(paths),
    origins: allowedOrigins(Deno.env.get("SITE_ORIGINS")),
    now: () => new Date(),
  }),
);
