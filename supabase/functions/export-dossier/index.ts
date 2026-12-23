// The entry of export-dossier in Deno. Secrets at Supabase: SITE_ORIGINS.
// Deployed with the check of Supabase on the token: there is always a session.
import { createDb, rateLimitHit } from "../_shared/db.ts";
import { allowedOrigins } from "../_shared/http.ts";
import type { Bundle } from "../_shared/pdf/bundle.ts";
import { sessionUser } from "../_shared/session.ts";
import { documentsStorage } from "../_shared/storage.ts";
import { handle, type ProjectDossiers } from "./handle.ts";

const url = Deno.env.get("SUPABASE_URL") ?? "";
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const db = createDb(url, serviceKey);

const documents = documentsStorage(url, serviceKey);
const exports = documentsStorage(url, serviceKey, "exports");

Deno.serve((request) =>
  handle(request, {
    getUser: sessionUser(url, serviceKey),
    hit: rateLimitHit(db),
    bundle: (actor, dossierId) => db.rpc<Bundle>("dossier_bundle_as", { p_actor: actor, p_dossier: dossierId }),
    projectDossiers: (actor, projectId) => db.rpc<ProjectDossiers>("project_bundle_dossiers_as", { p_actor: actor, p_project: projectId }),
    download: documents.download,
    upload: exports.upload,
    list: exports.list,
    remove: exports.remove,
    signUrl: exports.signUrl,
    origins: allowedOrigins(Deno.env.get("SITE_ORIGINS")),
    now: () => new Date(),
    id: () => crypto.randomUUID().slice(0, 8),
  }),
);
