// report-error: one row per unexpected error in the app (ARCHITECTUUR 3.37). Open without a session,
// because an error can come before anyone signs in. Order: count the attempt per address of the
// connection (only a print, gone after a day), check the report, clean it, write the row. The answer
// never says more than that it arrived: the browser does nothing with it.
import { errorSchema, toRow } from "../_shared/clientError.ts";
import { clientIp, corsHeaders, fail, ok, readObject } from "../_shared/http.ts";
import { type RateLimitHit, limit } from "../_shared/rateLimit.ts";

export const ACTION = "report-error";
export const MAX_PER_HOUR = 30;
const WINDOW_SECONDS = 3600;

export type ErrorRow = ReturnType<typeof toRow>;

export interface Deps {
  hit: RateLimitHit;
  insert: (row: ErrorRow) => Promise<void>;
  origins: string[];
  now: () => Date;
}

export async function handle(request: Request, deps: Deps): Promise<Response> {
  const headers = corsHeaders(request.headers.get("origin"), deps.origins);
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (request.method !== "POST") return fail({ code: "not_found" }, headers);

  const body = await readObject(request, 30_000);
  if (!body) return fail({ code: "invalid_input" }, headers);

  const ip = clientIp(request);
  try {
    const minutes = await limit(deps.hit, ip ? [`ip:${ip}`] : [], ACTION, MAX_PER_HOUR, WINDOW_SECONDS, deps.now());
    if (minutes !== null) return ok({}, headers);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }

  const result = errorSchema.safeParse(body);
  if (!result.success) return fail({ code: "invalid_input" }, headers);

  try {
    await deps.insert(toRow(result.data));
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
  return ok({}, headers);
}
