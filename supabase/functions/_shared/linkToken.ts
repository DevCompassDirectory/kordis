// What every link page shares in its function (D00, DATABASE 12.2): a limit per sender, and the codes of
// a token as the page knows them. A wrong token counts on the token itself, in the database.
import type { ErrorCode } from "./http.ts";
import { type RateLimitHit, limit } from "./rateLimit.ts";

export const MAX_LINK_PER_HOUR = 30;
const WINDOW_SECONDS = 3600;

/** Minutes to wait, or null. Without an address there is nothing to count by, so no limit here. */
export function limitLink(hit: RateLimitHit, ip: string | null, action: string, now: Date): Promise<number | null> {
  return limit(hit, ip ? [`ip:${ip}`] : [], action, MAX_LINK_PER_HOUR, WINDOW_SECONDS, now);
}

const known = new Set<ErrorCode>([
  "token_invalid",
  "token_expired",
  "token_used",
  "token_revoked",
  "token_blocked",
  "wrong_account",
  "conflict",
  "invalid_input",
  "not_found",
]);

/** A code from the database as an error code. Anything else is unavailable, never a leak. */
export function asErrorCode(code: string): ErrorCode {
  return known.has(code as ErrorCode) ? (code as ErrorCode) : "unavailable";
}

/** A token as it travels in a link: base64url, 43 characters from newToken, with some room. */
export const linkTokenPattern = /^[A-Za-z0-9_-]{20,200}$/;
