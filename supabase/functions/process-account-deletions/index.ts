// The entry of process-account-deletions in Deno. Secrets at Supabase: CRON_SECRET, MAIL_API_KEY, MAIL_FROM.
// Deployed with --no-verify-jwt: pg_cron calls it daily with the secret CRON_SECRET (migration 0059), which
// the function checks itself in constant time.
import { userSoftDeleter } from "../_shared/admin.ts";
import { createDb } from "../_shared/db.ts";
import { brevoSender, loggedSender } from "../_shared/mail/send.ts";
import { documentsStorage } from "../_shared/storage.ts";
import { listAll, storagePage } from "./files.ts";
import { type Claimed, handle } from "./handle.ts";

const url = Deno.env.get("SUPABASE_URL") ?? "";
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const db = createDb(url, serviceKey);
const page = storagePage(url, serviceKey);

Deno.serve((request) =>
  handle(request, {
    secret: Deno.env.get("CRON_SECRET") ?? "",
    claim: () => db.rpc<Claimed[]>("claim_account_deletions", {}),
    listAll: (bucket, folder) => listAll(page, bucket, folder),
    remove: (bucket, paths) => documentsStorage(url, serviceKey, bucket).remove(paths),
    softDelete: userSoftDeleter(url, serviceKey),
    loginClosed: async (profileId) => {
      await db.rpc("account_login_closed", { p_profile: profileId });
    },
    finish: async (profileId) => (await db.rpc<boolean>("finish_account_deletion", { p_profile: profileId })) === true,
    send: loggedSender(brevoSender(Deno.env.get("MAIL_API_KEY"), Deno.env.get("MAIL_FROM")), db),
    expiredCopies: () => db.rpc<string[]>("expired_copies", {}),
    log: (message) => console.error(message),
  }),
);
