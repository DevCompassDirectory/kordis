// fetch-calendars: the own calendars fetched again (H6 10, DATABASE 15.8). Two ways in, both with POST:
// - pg_cron every half hour (0093) with the secret CRON_SECRET: every calendar that counts, the longest not fetched
//   first (calendar_sources_to_fetch);
// - the app, right after a calendar was switched on again (set_calendar_source answers fetch true), with the
//   session of the person and the body {sourceId}: only that calendar, and only when it is his.
// Deployed with --no-verify-jwt, so both are checked here. Per calendar: the address decrypted, checked again (also
// its addresses on the network), fetched and read, and all its busy times replaced (replace_calendar_busy). When
// that fails the old times keep counting and the error is recorded (record_calendar_error). A few at a time, within
// a time budget, so one slow calendar never stops the rest; what is left goes first in the next run. The address is
// never in an answer or a log: a log names the calendar by its id.
import { type FetchError, normaliseAddress, type Resolve } from "../_shared/calendar/address.ts";
import { decryptAddress } from "../_shared/calendar/crypto.ts";
import type { Busy } from "../_shared/calendar/ics.ts";
import { readCalendar } from "../_shared/calendar/read.ts";
import { hasSecret } from "../_shared/admin.ts";
import { corsHeaders, fail, ok, readObject } from "../_shared/http.ts";
import { type RateLimitHit, limit } from "../_shared/rateLimit.ts";
import type { GetUser } from "../_shared/session.ts";
import { z } from "zod";

export const MAX_NOW_PER_HOUR = 30;
export const BATCH = 6;
/** Stop starting new calendars after this long; a fetch takes at most 10 seconds, the function may run longer. */
export const BUDGET_MS = 100_000;

export interface SourceRow {
  source_id: string;
  profile_id: string;
  address_encrypted: string;
  last_fetched_at: string | null;
}

export interface Deps {
  secret: string;
  key: () => Promise<CryptoKey | null>;
  getUser: GetUser;
  hit: RateLimitHit;
  toFetch: (sourceId: string | null) => Promise<SourceRow[]>;
  replace: (sourceId: string, busy: Busy[]) => Promise<{ code: string }>;
  recordError: (sourceId: string, error: FetchError) => Promise<{ code: string }>;
  resolve: Resolve | null;
  fetch?: typeof fetch;
  origins: string[];
  now: () => Date;
  /** The clock for the budget, in milliseconds. */
  clock?: () => number;
  budgetMs?: number;
  log: (message: string) => void;
}

export type Outcome = "ok" | "off" | FetchError | "failed";

const nowSchema = z.object({ sourceId: z.string().uuid() });

/** One calendar: fetched and replaced, or its error recorded. Never throws. */
export async function fetchOne(row: SourceRow, key: CryptoKey, deps: Deps): Promise<Outcome> {
  const record = async (error: FetchError): Promise<Outcome> => {
    await deps.recordError(row.source_id, error).catch(() => deps.log(`fetch-calendars: error of ${row.source_id} not recorded`));
    return error;
  };
  let address: string;
  try {
    address = await decryptAddress(key, row.address_encrypted);
  } catch {
    deps.log(`fetch-calendars: address of ${row.source_id} does not open`);
    return record("address");
  }
  const normal = normaliseAddress(address);
  if ("error" in normal) return record(normal.error === "own" ? "address" : normal.error);
  let read;
  try {
    read = await readCalendar(normal.url, { fetch: deps.fetch, resolve: deps.resolve, now: deps.now });
  } catch {
    read = { error: "not_found" as const };
  }
  if ("error" in read) return record(read.error === "own" ? "address" : read.error);
  try {
    const result = await deps.replace(row.source_id, read.busy);
    if (result.code === "ok") return "ok";
    if (result.code === "off" || result.code === "not_found") return "off";
    deps.log(`fetch-calendars: times of ${row.source_id} refused (${result.code})`);
    return record("invalid");
  } catch {
    deps.log(`fetch-calendars: times of ${row.source_id} not saved`);
    return "failed";
  }
}

/** All rows, a batch at a time, until the budget is used. Returns how each went and how many were left. */
export async function fetchAll(rows: SourceRow[], key: CryptoKey, deps: Deps): Promise<{ outcomes: Outcome[]; left: number }> {
  const clock = deps.clock ?? (() => Date.now());
  const started = clock();
  const budget = deps.budgetMs ?? BUDGET_MS;
  const outcomes: Outcome[] = [];
  let at = 0;
  while (at < rows.length && clock() - started < budget) {
    const batch = rows.slice(at, at + BATCH);
    at += batch.length;
    outcomes.push(...(await Promise.all(batch.map((row) => fetchOne(row, key, deps)))));
  }
  return { outcomes, left: rows.length - at };
}

function count(outcomes: Outcome[]) {
  return {
    fetched: outcomes.filter((o) => o === "ok").length,
    failed: outcomes.filter((o) => o !== "ok" && o !== "off").length,
  };
}

export async function handle(request: Request, deps: Deps): Promise<Response> {
  const origin = request.headers.get("origin");
  const headers = corsHeaders(origin, deps.origins);
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (request.method !== "POST") return fail({ code: "not_found" }, headers);
  const authorization = request.headers.get("authorization");

  let key: CryptoKey | null;
  try {
    key = await deps.key();
  } catch {
    key = null;
  }

  // pg_cron, with the secret.
  if (hasSecret(authorization, deps.secret)) {
    if (!key) {
      deps.log("fetch-calendars: CALENDAR_SECRET is not set, nothing fetched");
      return ok({ fetched: 0, failed: 0, left: 0 }, headers);
    }
    let rows: SourceRow[];
    try {
      rows = (await deps.toFetch(null)) ?? [];
    } catch {
      deps.log("fetch-calendars: calendar_sources_to_fetch failed");
      return fail({ code: "unavailable" }, headers);
    }
    const { outcomes, left } = await fetchAll(rows, key, deps);
    const counted = count(outcomes);
    if (left > 0) deps.log(`fetch-calendars: ${left} calendars left for the next run`);
    return ok({ ...counted, left }, headers);
  }

  // The app, right after switching a calendar on: only his own.
  let user;
  try {
    user = await deps.getUser(authorization);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
  if (!user) return fail({ code: "not_found" }, headers);
  if (!key) return fail({ code: "unavailable" }, headers);
  try {
    const minutes = await limit(deps.hit, [`user:${user.id}`], "fetch-calendars", MAX_NOW_PER_HOUR, 3600, deps.now());
    if (minutes !== null) return fail({ code: "rate_limited", minutes }, headers);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
  const parsed = nowSchema.safeParse((await readObject(request)) ?? {});
  if (!parsed.success) return fail({ code: "invalid_input", field: "sourceId" }, headers);

  let rows: SourceRow[];
  try {
    rows = (await deps.toFetch(parsed.data.sourceId)) ?? [];
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
  const row = rows.find((r) => r.source_id === parsed.data.sourceId && r.profile_id === user.id);
  if (!row) return fail({ code: "not_found" }, headers);
  const outcome = await fetchOne(row, key, deps);
  if (outcome === "failed") return fail({ code: "unavailable" }, headers);
  return ok({ result: outcome }, headers);
}
