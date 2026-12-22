// evaluate-dossier: Bekijk de uitkomst (E9 4, DOSSIER 4, DATABASE 12, ARCHITECTUUR 3.70). With a session only;
// for whoever manages the job. The database checks that every question is confirmed, puts the name and the
// moment under the answers and counts per viewpoint. The outcome is not in the answer: the page of the
// dossier (E8) shows it, never this page while it is being filled in.
import { z } from "zod";
import { corsHeaders, type ErrorCode, fail, ok, readObject } from "../_shared/http.ts";
import { type RateLimitHit, limit } from "../_shared/rateLimit.ts";
import type { GetUser } from "../_shared/session.ts";

export const MAX_EVALUATIONS_PER_HOUR = 120;

export interface Evaluated {
  code: string;
  dossier_id: string | null;
  booking_id: string | null;
  project_id: string | null;
  missing: number | null;
}

export interface Deps {
  getUser: GetUser;
  hit: RateLimitHit;
  evaluate: (actor: string, dossierId: string) => Promise<Evaluated>;
  origins: string[];
  now: () => Date;
}

const schema = z.object({ dossierId: z.string().uuid() });
const known: ErrorCode[] = ["not_found", "locked"];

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
    const minutes = await limit(deps.hit, [`user:${user.id}`], "evaluate-dossier", MAX_EVALUATIONS_PER_HOUR, 3600, deps.now());
    if (minutes !== null) return fail({ code: "rate_limited", minutes }, headers);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }

  const parsed = schema.safeParse((await readObject(request)) ?? {});
  if (!parsed.success) return fail({ code: "invalid_input", field: "dossierId" }, headers);

  try {
    const result = await deps.evaluate(user.id, parsed.data.dossierId);
    // Not every question confirmed: the page says how many are left.
    if (result.code === "incomplete") return fail({ code: "conflict", reason: `incomplete:${result.missing ?? 0}` }, headers);
    if (result.code !== "ok") {
      const code = (known as string[]).includes(result.code) ? (result.code as ErrorCode) : "unavailable";
      return fail({ code }, headers);
    }
    return ok({ dossierId: result.dossier_id, bookingId: result.booking_id, projectId: result.project_id }, headers);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
}
