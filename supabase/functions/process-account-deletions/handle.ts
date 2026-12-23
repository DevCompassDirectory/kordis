// process-account-deletions: the daily run (DATABASE 3.2 and 12, H7, step 2.18). Called by pg_cron with the
// secret CRON_SECRET; anyone else gets not_found. The database does its part in claim_account_deletions:
// only who is due, whose blockers are gone, and once per night. A person comes by in two stages, each on its
// own night, because an access token lives an hour after the login is closed (jwt_expiry):
// - close: the database has scrubbed him. His files go through the Storage API and the auth user is
//   soft-deleted with GoTrue; when that worked, account_login_closed notes the moment. No finish, no mail.
// - finish: the login has been closed for more than an hour, and the database has scrubbed again what he
//   wrote in that hour. The files go once more, the soft delete is repeated (a 404 counts as done),
//   finish_account_deletion says it is done, and only then the mail goes to the old address. It answers
//   false when another run finished him first: then he is done too, and the mail does not go twice.
// A failure of one person is logged with his profile id only and does not stop the next; the database gives
// him again the next night, until it is done. Last, the copies older than seven days go.
import { hasSecret, type DeleteUser } from "../_shared/admin.ts";
import { fail, ok } from "../_shared/http.ts";
import { deletionDoneMail } from "../_shared/mail/deletionMails.ts";
import type { SendMail } from "../_shared/mail/send.ts";

/** A row of claim_account_deletions: the database work is done and deleted_at is set, now or on an earlier night. */
export interface Claimed {
  profileId: string;
  /** close: close the login. finish: finish and mail. Anything else counts as close, so nothing finishes by mistake. */
  stage: "close" | "finish";
  /** The old address, before the profile was scrubbed. */
  email: string | null;
  name: string | null;
  soleTraderOrgIds: string[];
}

export interface Deps {
  secret: string;
  claim: () => Promise<Claimed[]>;
  /** Every file under a folder of a bucket, also in deeper folders. */
  listAll: (bucket: string, folder: string) => Promise<string[]>;
  remove: (bucket: string, paths: string[]) => Promise<void>;
  softDelete: DeleteUser;
  /** The login is closed: the database notes when, so that finish waits for the last access token. */
  loginClosed: (profileId: string) => Promise<void>;
  /** The files and the login are done: the database forgets the old address. True only for the run that finished him. */
  finish: (profileId: string) => Promise<boolean>;
  send: SendMail;
  expiredCopies: () => Promise<string[]>;
  log: (message: string) => void;
}

/** The Storage API removes at most this many paths in one call. */
export const REMOVE_CHUNK = 1000;

/** The folders of one person: his own files and those of each sole trader org of his (DATABASE 11). */
export function foldersOf(person: Claimed): Array<[bucket: string, folder: string]> {
  return [
    ["certificates", person.profileId],
    ["avatars", person.profileId],
    ...person.soleTraderOrgIds.map((org): [string, string] => ["insurances", org]),
    ["exports", `${person.profileId}/copy`],
  ];
}

async function removeAll(deps: Deps, bucket: string, paths: string[]): Promise<void> {
  for (let i = 0; i < paths.length; i += REMOVE_CHUNK) await deps.remove(bucket, paths.slice(i, i + REMOVE_CHUNK));
}

/** True when the stage of the person worked fully. */
async function processOne(deps: Deps, person: Claimed): Promise<boolean> {
  let done = true;
  try {
    for (const [bucket, folder] of foldersOf(person)) await removeAll(deps, bucket, await deps.listAll(bucket, folder));
  } catch {
    deps.log(`process-account-deletions: files failed for ${person.profileId}`);
    done = false;
  }
  // The access closes also when a file stayed behind.
  let loggedOut = true;
  try {
    await deps.softDelete(person.profileId);
  } catch {
    deps.log(`process-account-deletions: auth failed for ${person.profileId}`);
    loggedOut = false;
  }
  if (!loggedOut) return false;

  if (person.stage !== "finish") {
    // close: the hour of the last access token starts now. Finish and the mail come on a later night.
    try {
      await deps.loginClosed(person.profileId);
    } catch {
      deps.log(`process-account-deletions: login closed failed for ${person.profileId}`);
      return false;
    }
    return done;
  }

  if (!done) return false;
  let finished: boolean;
  try {
    finished = (await deps.finish(person.profileId)) === true;
  } catch {
    deps.log(`process-account-deletions: finish failed for ${person.profileId}`);
    return false;
  }
  // Another run finished him first: he is done, and that run sent the mail.
  if (!finished) return true;
  // The mail says it is all gone: only when it is, and once.
  if (person.email) await deps.send(deletionDoneMail(person.email, person.name ?? undefined)).catch(() => undefined);
  return true;
}

export async function handle(request: Request, deps: Deps): Promise<Response> {
  const headers: Record<string, string> = {};
  if (request.method !== "POST") return fail({ code: "not_found" }, headers);
  if (!hasSecret(request.headers.get("authorization"), deps.secret)) return fail({ code: "not_found" }, headers);

  let claimed: Claimed[];
  try {
    claimed = (await deps.claim()) ?? [];
  } catch {
    deps.log("process-account-deletions: claim failed");
    return fail({ code: "unavailable" }, headers);
  }

  let processed = 0;
  let failed = 0;
  for (const person of claimed) {
    if (await processOne(deps, person)) processed++;
    else failed++;
  }

  let copiesRemoved = 0;
  try {
    const names = (await deps.expiredCopies()) ?? [];
    await removeAll(deps, "exports", names);
    copiesRemoved = names.length;
  } catch {
    deps.log("process-account-deletions: expired copies failed");
  }

  return ok({ processed, failed, copiesRemoved }, headers);
}
