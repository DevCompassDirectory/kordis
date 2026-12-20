// verify-registration: check a Dutch number at the KvK (H2 4, DATABASE 12, ARCHITECTUUR 3.43). With a
// session; only the owner, only a Dutch number, once a day per company. When the KvK cannot be reached,
// that does not count as the check of the day and nothing blocks (H2 5).
import { z } from "zod";
import { corsHeaders, fail, ok, readObject } from "../_shared/http.ts";
import type { KvkLookup } from "../_shared/kvk.ts";
import { type CheckStart, checkCompany } from "../_shared/registrationCheck.ts";
import { type RateLimitHit, limit } from "../_shared/rateLimit.ts";
import type { GetUser } from "../_shared/session.ts";

export const MAX_CHECKS_PER_HOUR = 30;

export type { CheckStart };

export interface Deps {
  getUser: GetUser;
  hit: RateLimitHit;
  start: (actor: string, orgId: string) => Promise<CheckStart>;
  cancel: (orgId: string) => Promise<void>;
  verified: (orgId: string, number: string) => Promise<string | null>;
  lookup: KvkLookup;
  origins: string[];
  now: () => Date;
}

const schema = z.object({ orgId: z.string().uuid() });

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
    const minutes = await limit(deps.hit, [`user:${user.id}`], "verify-registration", MAX_CHECKS_PER_HOUR, 3600, deps.now());
    if (minutes !== null) return fail({ code: "rate_limited", minutes }, headers);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
  const parsed = schema.safeParse((await readObject(request)) ?? {});
  if (!parsed.success) return fail({ code: "invalid_input" }, headers);

  try {
    const result = await checkCompany(deps, user.id, parsed.data.orgId);
    if (result.state === "not_found") return fail({ code: "not_found" }, headers);
    return ok(result, headers);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
}
