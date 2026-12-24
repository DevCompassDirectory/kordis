// ical-feed: what someone's own calendar fetches (H6, step 3.4, DATABASE 12, ARCHITECTUUR 3.85). Without a
// session: the token in the address is the only key. An unknown, closed or no longer allowed address gives the
// same 404 and nothing in it. Only a wrong address counts toward the limit per sender, so the servers of a
// calendar that fetch many addresses are not blocked.
import { clientIp } from "../_shared/http.ts";
import { calendarFile, type Feed } from "../_shared/ical.ts";
import { linkTokenPattern } from "../_shared/linkToken.ts";
import { type RateLimitHit, limit } from "../_shared/rateLimit.ts";
import { tokenHash } from "../_shared/token.ts";

export const ACTION = "ical-feed";
export const MAX_WRONG_PER_HOUR = 30;

export interface Deps {
  hit: RateLimitHit;
  /** calendar_feed in the database: the jobs, or null. */
  feed: (hash: string) => Promise<Feed | null>;
  origin: string;
  now: () => Date;
}

const robots = { "X-Robots-Tag": "noindex, nofollow", "Referrer-Policy": "no-referrer" };

function nothing(status = 404): Response {
  return new Response(null, { status, headers: { ...robots, "Cache-Control": "no-store" } });
}

/** The token from /ical-feed/<token>.ics, or null. */
export function tokenOf(url: string): string | null {
  const last = new URL(url).pathname.split("/").filter(Boolean).at(-1) ?? "";
  const token = last.replace(/\.ics$/i, "");
  return linkTokenPattern.test(token) ? token : null;
}

export async function handle(request: Request, deps: Deps): Promise<Response> {
  if (request.method !== "GET" && request.method !== "HEAD") return nothing();
  const wrong = async (): Promise<Response> => {
    const ip = clientIp(request);
    try {
      const minutes = await limit(deps.hit, ip ? [`ip:${ip}`] : [], ACTION, MAX_WRONG_PER_HOUR, 3600, deps.now());
      if (minutes !== null) return nothing(429);
    } catch {
      // Counting failed: the answer stays the same nothing.
    }
    return nothing();
  };

  const token = tokenOf(request.url);
  if (!token) return wrong();
  let feed: Feed | null;
  try {
    feed = await deps.feed(await tokenHash(token));
  } catch {
    return nothing(503);
  }
  if (!feed) return wrong();

  const body = calendarFile(feed, deps.origin, deps.now());
  return new Response(request.method === "HEAD" ? null : body, {
    status: 200,
    headers: {
      ...robots,
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'inline; filename="kordis.ics"',
      "Cache-Control": "private, max-age=900",
    },
  });
}
