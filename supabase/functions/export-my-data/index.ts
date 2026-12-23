// The entry of export-my-data in Deno. Secrets at Supabase: MAIL_API_KEY, MAIL_FROM, SITE_ORIGINS.
// Deployed with the check of Supabase on the token: there is always a session.
import { createDb, rateLimitHit } from "../_shared/db.ts";
import { allowedOrigins } from "../_shared/http.ts";
import { brevoSender, loggedSender } from "../_shared/mail/send.ts";
import type { MyData } from "../_shared/pdf/copy.ts";
import { sessionUser } from "../_shared/session.ts";
import { documentsStorage } from "../_shared/storage.ts";
import { handle, type Ready } from "./handle.ts";

/** The runtime of Supabase: work that goes on after the answer. */
declare const EdgeRuntime: { waitUntil: (promise: Promise<unknown>) => void };

const url = Deno.env.get("SUPABASE_URL") ?? "";
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const db = createDb(url, serviceKey);
const exports = documentsStorage(url, serviceKey, "exports");

Deno.serve((request) =>
  handle(request, {
    getUser: sessionUser(url, serviceKey),
    hit: rateLimitHit(db),
    myData: (actor) => db.rpc<MyData | null>("my_data_as", { p_actor: actor }),
    upload: exports.upload,
    list: exports.list,
    signUrl: exports.signUrl,
    ready: (actor) => db.rpc<Ready | null>("copy_ready_as", { p_actor: actor }),
    send: loggedSender(brevoSender(Deno.env.get("MAIL_API_KEY"), Deno.env.get("MAIL_FROM")), db),
    origins: allowedOrigins(Deno.env.get("SITE_ORIGINS")),
    now: () => new Date(),
    id: () => crypto.randomUUID().slice(0, 8),
    waitUntil: (promise) => EdgeRuntime.waitUntil(promise),
    log: (message) => console.error(message),
  }),
);
