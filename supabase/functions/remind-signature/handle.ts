// remind-signature: Herinner (G2 4, ARCHITECTUUR 3.73). With a session; whoever asked for the signature. At
// most once a day per request, with a fresh link; the old one keeps working until it expires.
import { z } from "zod";
import { corsHeaders, fail, ok, readObject, siteOrigin } from "../_shared/http.ts";
import { signReminderMail } from "../_shared/mail/signMails.ts";
import type { SendMail } from "../_shared/mail/send.ts";
import { type RateLimitHit, limit } from "../_shared/rateLimit.ts";
import type { GetUser } from "../_shared/session.ts";
import { newToken, tokenHash } from "../_shared/token.ts";

export interface Reminded {
  code: string;
  reason?: string;
  email?: string;
  orgName?: string;
  title?: string;
}

export interface Deps {
  getUser: GetUser;
  hit: RateLimitHit;
  remind: (actor: string, requestId: string, tokenHash: string) => Promise<Reminded>;
  send: SendMail;
  origins: string[];
  now: () => Date;
  newToken?: () => string;
}

const schema = z.object({ requestId: z.string().uuid() });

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
    const minutes = await limit(deps.hit, [`user:${user.id}`], "remind-signature", 30, 3600, deps.now());
    if (minutes !== null) return fail({ code: "rate_limited", minutes }, headers);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
  const parsed = schema.safeParse((await readObject(request)) ?? {});
  if (!parsed.success) return fail({ code: "invalid_input", field: "requestId" }, headers);

  const token = (deps.newToken ?? newToken)();
  let result: Reminded;
  try {
    result = await deps.remind(user.id, parsed.data.requestId, await tokenHash(token));
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
  if (result.code !== "ok") {
    return fail(result.code === "conflict" ? (result.reason ? { code: "conflict", reason: result.reason } : { code: "conflict" }) : { code: "not_found" }, headers);
  }
  const sent = await deps
    .send(signReminderMail(siteOrigin(origin, deps.origins), result.email ?? "", token, result.orgName ?? "", result.title ?? ""))
    .then((r) => r.sent, () => false);
  return ok({ mailed: sent }, headers);
}
