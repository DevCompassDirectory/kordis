// update-registration: the country of establishment and its number (H2 4, DATABASE 3.2 and 12,
// ARCHITECTUUR 3.43). The only way to change them: the kind follows the country, and the check starts
// again. With a session; only the owner. "Not there" and "not allowed" are the same answer.
import { z } from "zod";
import { corsHeaders, fail, ok, readObject } from "../_shared/http.ts";
import { type RateLimitHit, limit } from "../_shared/rateLimit.ts";
import { checkRegistration, countries } from "../_shared/registration.ts";
import type { GetUser } from "../_shared/session.ts";

export const MAX_UPDATES_PER_HOUR = 30;

export interface UpdateArgs {
  actor: string;
  orgId: string;
  countryCode: string;
  kind: string;
  number: string;
  tradeRegisterNumber: string | null;
  vatNumber: string | null;
}

export interface Deps {
  getUser: GetUser;
  hit: RateLimitHit;
  update: (args: UpdateArgs) => Promise<string>;
  origins: string[];
  now: () => Date;
}

const schema = z.object({
  orgId: z.string().uuid(),
  country: z.enum(countries),
  registrationNumber: z.string().max(60).optional(),
  tradeRegisterNumber: z.string().max(60).optional(),
  vatNumber: z.string().max(60).optional(),
});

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
    const minutes = await limit(deps.hit, [`user:${user.id}`], "update-registration", MAX_UPDATES_PER_HOUR, 3600, deps.now());
    if (minutes !== null) return fail({ code: "rate_limited", minutes }, headers);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
  const parsed = schema.safeParse((await readObject(request)) ?? {});
  if (!parsed.success) {
    const field = String(parsed.error.issues[0]?.path[0] ?? "");
    return fail({ code: "invalid_input", ...(field ? { field } : {}) }, headers);
  }
  const { orgId, country, ...numbers } = parsed.data;
  const checked = checkRegistration(country, numbers);
  if (!checked.ok) return fail({ code: "invalid_input", field: checked.field, reason: checked.problem }, headers);

  let code: string;
  try {
    code = await deps.update({
      actor: user.id,
      orgId,
      countryCode: checked.countryCode,
      kind: checked.kind,
      number: checked.number,
      tradeRegisterNumber: checked.tradeRegisterNumber,
      vatNumber: checked.vatNumber,
    });
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
  if (code === "ok") return ok({ countryCode: checked.countryCode, kind: checked.kind, number: checked.number }, headers);
  return fail({ code: code === "invalid_input" ? "invalid_input" : "not_found" }, headers);
}
