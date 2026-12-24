// create-calendar-feed: Maak een adres and Nieuw adres maken on H6 and on a project (step 3.4, ARCHITECTUUR
// 3.85). With a session only. The token is made here like every link; the database keeps only its hash and
// closes the old address. The address is given back once. "Not there" and "not allowed" are the same answer.
import { z } from "zod";
import { corsHeaders, fail, ok, readObject } from "../_shared/http.ts";
import { asErrorCode } from "../_shared/linkToken.ts";
import { type RateLimitHit, limit } from "../_shared/rateLimit.ts";
import type { GetUser } from "../_shared/session.ts";
import { newToken, tokenHash } from "../_shared/token.ts";

export const ACTION = "create-calendar-feed";
export const MAX_PER_HOUR = 10;

export interface CreateArgs {
  actor: string;
  projectId: string | null;
  tokenHash: string;
}

export interface Created {
  code: string;
  since: string | null;
}

export interface Deps {
  getUser: GetUser;
  hit: RateLimitHit;
  create: (args: CreateArgs) => Promise<Created>;
  /** Where ical-feed answers, without a slash at the end. */
  feedBase: string;
  origins: string[];
  now: () => Date;
  newToken?: () => string;
}

const schema = z.object({ projectId: z.string().uuid().nullish() });

/** The address a calendar fetches. */
export function feedUrl(base: string, token: string): string {
  return `${base}/${token}.ics`;
}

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
    const minutes = await limit(deps.hit, [`user:${user.id}`], ACTION, MAX_PER_HOUR, 3600, deps.now());
    if (minutes !== null) return fail({ code: "rate_limited", minutes }, headers);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }

  const parsed = schema.safeParse((await readObject(request)) ?? {});
  if (!parsed.success) return fail({ code: "invalid_input", field: "projectId" }, headers);

  const token = (deps.newToken ?? newToken)();
  let created: Created;
  try {
    created = await deps.create({ actor: user.id, projectId: parsed.data.projectId ?? null, tokenHash: await tokenHash(token) });
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
  if (created.code !== "ok") return fail({ code: asErrorCode(created.code) }, headers);
  return ok({ url: feedUrl(deps.feedBase, token), since: created.since }, headers);
}
