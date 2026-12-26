// save-calendar-source: an own calendar added, or its address replaced (H6 10, DATABASE 15.8). With a session. The
// address is checked, fetched once and read; only when all of that works is it encrypted and kept, with its busy
// times, in one step in save_calendar_source (0070). When anything fails nothing is kept, and the answer says why
// with a code the page turns into calendar.source.error.* (TEKSTEN-APP-MPA 22):
// - invalid_input with field address and reason invalid, not_found, address, too_large, timeout or own;
// - conflict with reason too_many (twenty calendars a person);
// - not_found for a calendar that is not his; unavailable when CALENDAR_SECRET is missing or the database fails.
// The address is never in an answer, an error or a log.
import { z } from "zod";
import { type AddressError, normaliseAddress, type OwnFeed, providerOf, type Resolve } from "../_shared/calendar/address.ts";
import { encryptAddress } from "../_shared/calendar/crypto.ts";
import type { Busy } from "../_shared/calendar/ics.ts";
import { readCalendar } from "../_shared/calendar/read.ts";
import { corsHeaders, type FunctionError, fail, ok, readObject } from "../_shared/http.ts";
import { type RateLimitHit, limit } from "../_shared/rateLimit.ts";
import type { GetUser } from "../_shared/session.ts";

export const MAX_SAVES_PER_HOUR = 20;

export const schema = z.object({
  sourceId: z.string().uuid().nullish(),
  name: z.string().trim().min(1).max(80).nullish(),
  address: z.string().trim().min(1).max(8192),
});

export type Input = z.infer<typeof schema>;

export interface SaveArgs {
  p_actor: string;
  p_source: string | null;
  p_name: string | null;
  p_provider: string;
  p_address_encrypted: string;
  p_busy: Busy[];
}

/** What save_calendar_source answers. */
export interface SaveResult {
  code: string;
  sourceId?: string;
}

export interface Deps {
  getUser: GetUser;
  hit: RateLimitHit;
  /** The key from CALENDAR_SECRET, or null when it is not set. */
  key: () => Promise<CryptoKey | null>;
  save: (args: SaveArgs) => Promise<SaveResult>;
  own: OwnFeed;
  resolve: Resolve | null;
  fetch?: typeof fetch;
  origins: string[];
  now: () => Date;
}

/** The code of a calendar that did not work, in the words of the browser. */
export function calendarError(code: AddressError): FunctionError {
  return { code: "invalid_input", field: "address", reason: code };
}

export function saveError(code: string): FunctionError {
  switch (code) {
    case "not_found":
      return { code: "not_found" };
    case "invalid":
      return { code: "invalid_input" };
    case "too_many":
      return { code: "conflict", reason: "too_many" };
    default:
      return { code: "unavailable" };
  }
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

  let key: CryptoKey | null;
  try {
    key = await deps.key();
  } catch {
    key = null;
  }
  if (!key) return fail({ code: "unavailable" }, headers);

  try {
    const minutes = await limit(deps.hit, [`user:${user.id}`], "save-calendar-source", MAX_SAVES_PER_HOUR, 3600, deps.now());
    if (minutes !== null) return fail({ code: "rate_limited", minutes }, headers);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }

  const parsed = schema.safeParse((await readObject(request)) ?? {});
  if (!parsed.success) {
    const field = parsed.error.issues[0]?.path[0];
    return fail({ code: "invalid_input", ...(typeof field === "string" ? { field } : {}) }, headers);
  }
  const input = parsed.data;
  const sourceId = input.sourceId ?? null;
  if (!sourceId && !input.name) return fail({ code: "invalid_input", field: "name" }, headers);

  const address = normaliseAddress(input.address, deps.own);
  if ("error" in address) return fail(calendarError(address.error), headers);

  const read = await readCalendar(address.url, { fetch: deps.fetch, resolve: deps.resolve, now: deps.now });
  if ("error" in read) return fail(calendarError(read.error), headers);
  if (read.kordis) return fail(calendarError("own"), headers);

  let result: SaveResult;
  try {
    result = await deps.save({
      p_actor: user.id,
      p_source: sourceId,
      p_name: input.name ?? null,
      p_provider: providerOf(address.url),
      p_address_encrypted: await encryptAddress(key, address.url.href),
      p_busy: read.busy,
    });
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
  if (result.code !== "ok" || !result.sourceId) return fail(saveError(result.code), headers);
  return ok({ sourceId: result.sourceId, busy: read.busy.length }, headers);
}
