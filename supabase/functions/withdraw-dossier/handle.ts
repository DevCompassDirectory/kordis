// withdraw-dossier: Dossier intrekken (E8 4, DOSSIER 4.6, DATABASE 12, ARCHITECTUUR 3.71). With a session only;
// owner or planner, with a reason. The dossier stays readable with the reason; afterwards a new one can begin.
// A locked dossier tells the zzp'er in a notification, never with the outcome.
import { z } from "zod";
import { corsHeaders, type ErrorCode, fail, ok, readObject } from "../_shared/http.ts";
import { type RateLimitHit, limit } from "../_shared/rateLimit.ts";
import type { GetUser } from "../_shared/session.ts";

export const MAX_WITHDRAWALS_PER_HOUR = 60;

export interface Withdrawn {
  code: string;
  booking_id: string | null;
  project_id: string | null;
}

export interface Deps {
  getUser: GetUser;
  hit: RateLimitHit;
  withdraw: (actor: string, dossierId: string, reason: string) => Promise<Withdrawn>;
  origins: string[];
  now: () => Date;
}

const schema = z.object({ dossierId: z.string().uuid(), reason: z.string().trim().min(1).max(2000) });
const known: ErrorCode[] = ["not_found", "conflict", "invalid_input"];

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
    const minutes = await limit(deps.hit, [`user:${user.id}`], "withdraw-dossier", MAX_WITHDRAWALS_PER_HOUR, 3600, deps.now());
    if (minutes !== null) return fail({ code: "rate_limited", minutes }, headers);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }

  const parsed = schema.safeParse((await readObject(request)) ?? {});
  if (!parsed.success) {
    const field = parsed.error.issues[0]?.path[0] === "dossierId" ? "dossierId" : "reason";
    return fail({ code: "invalid_input", field }, headers);
  }

  try {
    const result = await deps.withdraw(user.id, parsed.data.dossierId, parsed.data.reason);
    // A project lead may read the dossier but not withdraw it: to him it is not there to withdraw.
    if (result.code === "forbidden") return fail({ code: "not_found" }, headers);
    if (result.code !== "ok") {
      const code = (known as string[]).includes(result.code) ? (result.code as ErrorCode) : "unavailable";
      return fail(code === "invalid_input" ? { code, field: "reason" } : { code }, headers);
    }
    return ok({ dossierId: parsed.data.dossierId, bookingId: result.booking_id, projectId: result.project_id }, headers);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
}
