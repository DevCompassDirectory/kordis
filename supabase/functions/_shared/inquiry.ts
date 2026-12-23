// What the six functions of an inquiry share (ARCHITECTUUR 3.76): the start of a request with a session and
// a limit per hour, and the answer of the database ({ code, field?, reason? }) as an error code.
import { corsHeaders, type ErrorCode, fail, type FunctionError } from "./http.ts";
import type { Mail, SendMail } from "./mail/send.ts";
import { type RateLimitHit, limit } from "./rateLimit.ts";
import type { GetUser, SessionUser } from "./session.ts";

export interface DbResult {
  code: string;
  field?: string;
  reason?: string;
}

export interface SessionDeps {
  getUser: GetUser;
  hit: RateLimitHit;
  origins: string[];
  now: () => Date;
}

const known: ErrorCode[] = ["not_found", "invalid_input", "conflict", "cannot_hire"];

/** The error for a result that is not ok. Anything the database does not name is unavailable. */
export function failFrom(result: DbResult | null, headers: Record<string, string>): Response {
  const code = result && (known as string[]).includes(result.code) ? (result.code as ErrorCode) : "unavailable";
  const error: FunctionError = { code };
  if (code === "invalid_input" && result?.field) error.field = result.field;
  if (code === "conflict" && result?.reason) error.reason = result.reason;
  return fail(error, headers);
}

/** CORS, POST only, a session and the limit. Either the headers and the user, or the response to give. */
export async function startWithSession(
  request: Request,
  deps: SessionDeps,
  action: string,
  maxPerHour: number,
): Promise<{ headers: Record<string, string>; user: SessionUser } | Response> {
  const headers = corsHeaders(request.headers.get("origin"), deps.origins);
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (request.method !== "POST") return fail({ code: "not_found" }, headers);
  let user: SessionUser | null;
  try {
    user = await deps.getUser(request.headers.get("authorization"));
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
  if (!user) return fail({ code: "not_found" }, headers);
  try {
    const minutes = await limit(deps.hit, [`user:${user.id}`], action, maxPerHour, 3600, deps.now());
    if (minutes !== null) return fail({ code: "rate_limited", minutes }, headers);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
  return { headers, user };
}

/** A mail that fails does not undo what happened: the step stands, and the app shows it. */
export async function sendAll(send: SendMail, mails: Mail[]): Promise<number> {
  let sent = 0;
  for (const mail of mails) {
    if (await send(mail).then((r) => r.sent, () => false)) sent += 1;
  }
  return sent;
}
