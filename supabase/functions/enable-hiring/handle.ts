// enable-hiring: a sole trader turns Zelf mensen inhuren on (H4 4, DATABASE 3.4 and 12, ARCHITECTUUR
// 3.45). He accepts the processing agreement: the version comes from _shared/legal.ts, never from the
// browser, and the acceptance and turning it on happen in one go in hiring_enable. With a session; only
// the owner of a sole trader. "Not there" and "not allowed" are the same answer.
import { z } from "zod";
import { clientIp, corsHeaders, fail, ok, readObject } from "../_shared/http.ts";
import { legalDocuments } from "../_shared/legal.ts";
import { type RateLimitHit, limit } from "../_shared/rateLimit.ts";
import type { GetUser } from "../_shared/session.ts";

export const MAX_PER_HOUR = 10;

export interface EnableArgs {
  actor: string;
  orgId: string;
  dpaVersion: string;
  ip: string | null;
}

export interface Deps {
  getUser: GetUser;
  hit: RateLimitHit;
  enable: (args: EnableArgs) => Promise<string>;
  origins: string[];
  now: () => Date;
}

const schema = z.object({ orgId: z.string().uuid(), acceptDpa: z.literal(true) });

export async function handle(request: Request, deps: Deps): Promise<Response> {
  const headers = corsHeaders(request.headers.get("origin"), deps.origins);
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
    const minutes = await limit(deps.hit, [`user:${user.id}`], "enable-hiring", MAX_PER_HOUR, 3600, deps.now());
    if (minutes !== null) return fail({ code: "rate_limited", minutes }, headers);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
  const parsed = schema.safeParse((await readObject(request)) ?? {});
  if (!parsed.success) {
    const field = String(parsed.error.issues[0]?.path[0] ?? "");
    return fail({ code: "invalid_input", ...(field ? { field } : {}) }, headers);
  }

  let code: string;
  try {
    code = await deps.enable({ actor: user.id, orgId: parsed.data.orgId, dpaVersion: legalDocuments.dpa.version, ip: clientIp(request) });
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
  if (code === "ok") return ok({}, headers);
  return fail({ code: code === "invalid_input" ? "invalid_input" : "not_found" }, headers);
}
