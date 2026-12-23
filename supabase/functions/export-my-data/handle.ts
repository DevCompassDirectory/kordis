// export-my-data: Een kopie van je gegevens (H7 4, step 2.18, DATABASE 12). With a session only. Body {} starts a
// copy: the answer is busy at once, the pdf is made in the background from my_data_as, stored in the bucket
// exports under {profile_id}/copy/, and then a notification and the mail copy.ready say it is there. The page
// fetches it with {latest: true}: the newest copy of the last seven days, as a link of five minutes. The daily
// run of process-account-deletions removes older copies (expired_copies).
import { z } from "zod";
import { corsHeaders, fail, ok, readObject, siteOrigin } from "../_shared/http.ts";
import { copyReadyMail } from "../_shared/mail/copyMails.ts";
import type { SendMail } from "../_shared/mail/send.ts";
import { dayOf } from "../_shared/pdf/confirmation.ts";
import { type MyData, renderCopy } from "../_shared/pdf/copy.ts";
import { type RateLimitHit, limit } from "../_shared/rateLimit.ts";
import type { GetUser } from "../_shared/session.ts";

/** Starting a copy, per person per hour. Fetching the link of a copy that is there does not count. */
export const MAX_COPIES_PER_HOUR = 5;
/** The limit of the bucket exports (0006): a bigger file is not stored. */
export const MAX_BYTES = 10 * 1024 * 1024;
/** How long a copy stays (H7 5, mail copy.ready): the daily run removes it after this. */
export const KEEP_DAYS = 7;

export interface Ready {
  email: string | null;
  name: string | null;
}

export interface Deps {
  getUser: GetUser;
  hit: RateLimitHit;
  /** my_data_as: everything of your own, and nothing of anyone else. Null when the account is gone. */
  myData: (actor: string) => Promise<MyData | null>;
  /** The bucket exports. */
  upload: (path: string, bytes: Uint8Array) => Promise<void>;
  list: (folder: string) => Promise<string[]>;
  signUrl: (path: string, downloadName: string) => Promise<string>;
  /** copy_ready_as: the notification, and where the mail goes. Null when the account is gone. */
  ready: (actor: string) => Promise<Ready | null>;
  send: SendMail;
  origins: string[];
  now: () => Date;
  /** A unique part of the name, so two copies at the same moment never share a file. */
  id: () => string;
  /** Keeps the function alive for the work after the answer: EdgeRuntime.waitUntil in Deno. */
  waitUntil: (promise: Promise<unknown>) => void;
  /** Where a failure in the background goes: only the profile id, never what is in the copy. */
  log: (message: string) => void;
}

const schema = z.union([z.object({}).strict(), z.object({ latest: z.literal(true) }).strict()]);

/** The copies of one person (DATABASE 11): {profile_id}/copy/{stamp}-{random}.pdf in the bucket exports. */
export const copyFolder = (profileId: string) => `${profileId}/copy`;

const stamp = (at: Date) => at.toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
const STAMP = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z-/;
const nameOf = (path: string) => path.slice(path.lastIndexOf("/") + 1);
/** The moment in the name of a copy, or null for a file without one. */
const stampOf = (path: string): Date | null => {
  const m = STAMP.exec(nameOf(path));
  return m ? new Date(`${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6]}Z`) : null;
};

/** The name the browser saves the copy under: the Dutch day it was made, nothing else. */
export const copyFileName = (made: Date) => `kordis-gegevens-${dayOf(made.toISOString())}.pdf`;

/**
 * The copy, after the answer. Whatever fails here is logged with the profile id only and nothing is sent: a mail
 * about a copy that is not there would send you for nothing.
 */
async function inBackground(deps: Deps, actor: string, site: string): Promise<void> {
  try {
    const data = await deps.myData(actor);
    if (!data) {
      deps.log(`export-my-data: no data for ${actor}`);
      return;
    }
    const bytes = await renderCopy(data, deps.now());
    if (bytes.length > MAX_BYTES) {
      deps.log(`export-my-data: the copy of ${actor} is too large to store`);
      return;
    }
    // The moment it is stored, not the moment it was asked: {latest: true} takes the newest.
    await deps.upload(`${copyFolder(actor)}/${stamp(deps.now())}-${deps.id()}.pdf`, bytes);
    const to = await deps.ready(actor);
    if (!to?.email) {
      deps.log(`export-my-data: no address for the mail copy.ready of ${actor}`);
      return;
    }
    await deps.send(copyReadyMail(site, to.email, to.name ?? undefined));
  } catch {
    deps.log(`export-my-data: the copy of ${actor} failed`);
  }
}

/** {latest: true}: a link to your newest copy of the last seven days, with the day it goes. */
async function latest(deps: Deps, actor: string, headers: Record<string, string>): Promise<Response> {
  try {
    const now = deps.now().getTime();
    const newest = (await deps.list(copyFolder(actor)))
      .map((path) => ({ path, at: stampOf(path) }))
      .filter((f): f is { path: string; at: Date } => !!f.at && f.at.getTime() > now - KEEP_DAYS * 86_400_000)
      .sort((a, b) => a.at.getTime() - b.at.getTime())
      .at(-1);
    if (!newest) return fail({ code: "conflict", reason: "gone" }, headers);
    const name = copyFileName(newest.at);
    const until = new Date(newest.at.getTime() + KEEP_DAYS * 86_400_000).toISOString();
    return ok({ url: await deps.signUrl(newest.path, name), fileName: name, until }, headers);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
}

export async function handle(request: Request, deps: Deps): Promise<Response> {
  const origin = request.headers.get("origin");
  const headers = corsHeaders(origin, deps.origins);
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (request.method !== "POST") return fail({ code: "not_found" }, headers);

  let user;
  try {
    user = await deps.getUser(request.headers.get("authorization"));
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
  if (!user) return fail({ code: "not_found" }, headers);

  const parsed = schema.safeParse((await readObject(request)) ?? {});
  if (!parsed.success) return fail({ code: "invalid_input" }, headers);
  if ("latest" in parsed.data) return latest(deps, user.id, headers);

  try {
    const minutes = await limit(deps.hit, [`user:${user.id}`], "export-my-data", MAX_COPIES_PER_HOUR, 3600, deps.now());
    if (minutes !== null) return fail({ code: "rate_limited", minutes }, headers);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }

  deps.waitUntil(inBackground(deps, user.id, siteOrigin(origin, deps.origins)));
  return ok({ busy: true }, headers);
}
