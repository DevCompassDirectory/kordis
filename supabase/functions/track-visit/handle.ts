// track-visit: one count per page of the site that is looked at, and per click on the primary action
// (ARCHITECTUUR 3.31). Open without a session. Order: skip bots, count the attempt per address of the
// connection (only a print, gone after a day), check the count, write the row. The answer never says
// why a count was skipped: the browser does nothing with it.
import { botPattern, countedPath, visitSchema } from "../_shared/analytics.ts";
import {
  clientIp,
  corsHeaders,
  fail,
  ok,
  readObject,
} from "../_shared/http.ts";
import { type RateLimitHit, limit } from "../_shared/rateLimit.ts";

export const ACTION = "track-visit";
export const MAX_PER_HOUR = 300;
const WINDOW_SECONDS = 3600;

export interface PageViewRow {
  path: string;
  entry: boolean;
  referrer_host: string | null;
  device: "mobile" | "desktop";
  cta: string | null;
}

export interface Deps {
  hit: RateLimitHit;
  insert: (row: PageViewRow) => Promise<void>;
  origins: string[];
  /** The hosts of the site itself: a referrer from there is no origin of a visit. */
  ownHosts: string[];
  now: () => Date;
}

export async function handle(request: Request, deps: Deps): Promise<Response> {
  const headers = corsHeaders(request.headers.get("origin"), deps.origins);
  if (request.method === "OPTIONS")
    return new Response(null, { status: 204, headers });
  if (request.method !== "POST") return fail({ code: "not_found" }, headers);

  if (botPattern.test(request.headers.get("user-agent") ?? ""))
    return ok({}, headers);

  const body = await readObject(request, 2_000);
  if (!body) return fail({ code: "invalid_input" }, headers);

  const ip = clientIp(request);
  try {
    const minutes = await limit(
      deps.hit,
      ip ? [`ip:${ip}`] : [],
      ACTION,
      MAX_PER_HOUR,
      WINDOW_SECONDS,
      deps.now(),
    );
    if (minutes !== null) return ok({}, headers);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }

  const result = visitSchema.safeParse(body);
  const path = result.success ? countedPath(result.data.path) : null;
  if (!result.success || !path) return fail({ code: "invalid_input" }, headers);
  const { entry, referrer, device, cta } = result.data;
  const own = referrer !== null && deps.ownHosts.includes(referrer);

  try {
    await deps.insert({
      path,
      entry: entry && !own,
      referrer_host: own ? null : referrer,
      device,
      cta,
    });
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
  return ok({}, headers);
}
