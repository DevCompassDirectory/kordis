// request-account-deletion: Account verwijderen (H7 6, DATABASE 3.2 and 12, step 2.18). With a session only;
// the password is checked in the browser before this call. The database refuses while something must happen
// first, and sets the day after the grace period. The mail names that day, with the button to Toch niet.
import { z } from "zod";
import { corsHeaders, fail, ok, readObject, siteOrigin } from "../_shared/http.ts";
import { deletionRequestedMail } from "../_shared/mail/deletionMails.ts";
import type { SendMail } from "../_shared/mail/send.ts";
import { type RateLimitHit, limit } from "../_shared/rateLimit.ts";
import type { GetUser } from "../_shared/session.ts";

export const MAX_REQUESTS_PER_HOUR = 5;

export interface Blocker {
  code: string;
  count?: number;
  orgName?: string;
}

/** The answer of request_account_deletion_as. */
export type Requested =
  | { code: "ok"; dueOn: string; dueAt: string; email: string | null; name: string | null }
  | { code: "blocked"; blockers: Blocker[] }
  | { code: "conflict" };

export interface Deps {
  getUser: GetUser;
  hit: RateLimitHit;
  request: (actor: string) => Promise<Requested>;
  send: SendMail;
  origins: string[];
  now: () => Date;
}

const schema = z.object({}).strict();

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

  try {
    const minutes = await limit(deps.hit, [`user:${user.id}`], "request-account-deletion", MAX_REQUESTS_PER_HOUR, 3600, deps.now());
    if (minutes !== null) return fail({ code: "rate_limited", minutes }, headers);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }

  const parsed = schema.safeParse((await readObject(request)) ?? {});
  if (!parsed.success) return fail({ code: "invalid_input" }, headers);

  let result: Requested;
  try {
    result = await deps.request(user.id);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
  if (result.code === "blocked") return fail({ code: "conflict", reason: "blocked" }, headers);
  if (result.code !== "ok") return fail({ code: "conflict" }, headers);

  // A mail that does not go out is no reason to undo the request: H7 shows the day as well.
  const mail = deletionRequestedMail(siteOrigin(origin, deps.origins), result.email ?? user.email, result.dueOn, result.name ?? undefined);
  await deps.send(mail).catch(() => undefined);
  return ok({ dueOn: result.dueOn }, headers);
}
