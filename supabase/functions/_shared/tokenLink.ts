// The two link pages of the newsletter call a function with only the token from the link
// (DATABASE 12.2). Both are limited per sender, and the database counts a wrong token on the token.
import { clientIp, corsHeaders, type ErrorCode, fail, ok, readObject } from "./http.ts";
import { tokenSchema } from "./newsletter.ts";
import { type RateLimitHit, limit } from "./rateLimit.ts";
import { tokenHash } from "./token.ts";

export const MAX_PER_HOUR = 30;
const WINDOW_SECONDS = 3600;

export interface TokenDeps {
  hit: RateLimitHit;
  /** The function in the database: `ok`, or the code of the token. */
  run: (hash: string, ip: string | null) => Promise<string>;
  origins: string[];
  now: () => Date;
}

const tokenCodes = ["token_invalid", "token_expired", "token_used", "token_revoked"] as const;

export async function handleToken(request: Request, action: string, deps: TokenDeps): Promise<Response> {
  const headers = corsHeaders(request.headers.get("origin"), deps.origins);
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (request.method !== "POST") return fail({ code: "not_found" }, headers);

  const ip = clientIp(request);
  let minutes: number | null;
  try {
    minutes = await limit(deps.hit, ip ? [`ip:${ip}`] : [], action, MAX_PER_HOUR, WINDOW_SECONDS, deps.now());
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
  if (minutes !== null) return fail({ code: "rate_limited", minutes }, headers);

  const parsed = tokenSchema.safeParse((await readObject(request)) ?? {});
  if (!parsed.success) return fail({ code: "token_invalid" }, headers);

  let code: string;
  try {
    code = await deps.run(await tokenHash(parsed.data.token), ip);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
  if (code === "ok") return ok({}, headers);
  return fail({ code: (tokenCodes as readonly string[]).includes(code) ? (code as ErrorCode) : "unavailable" }, headers);
}
