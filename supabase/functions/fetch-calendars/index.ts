// The entry of fetch-calendars in Deno. Secrets at Supabase: CRON_SECRET, CALENDAR_SECRET, SITE_ORIGINS.
// Deployed with --no-verify-jwt: pg_cron calls it every half hour with CRON_SECRET (migration 0093), which the
// function checks itself in constant time; a call from the app has its session checked here with sessionUser.
import { denoResolver } from "../_shared/calendar/address.ts";
import { calendarKey } from "../_shared/calendar/crypto.ts";
import { createDb, rateLimitHit } from "../_shared/db.ts";
import { allowedOrigins } from "../_shared/http.ts";
import { sessionUser } from "../_shared/session.ts";
import { handle, type SourceRow } from "./handle.ts";

const url = Deno.env.get("SUPABASE_URL") ?? "";
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const db = createDb(url, serviceKey);
const key = calendarKey(Deno.env.get("CALENDAR_SECRET")).catch(() => null);

Deno.serve((request) =>
  handle(request, {
    secret: Deno.env.get("CRON_SECRET") ?? "",
    key: () => key,
    getUser: sessionUser(url, serviceKey),
    hit: rateLimitHit(db),
    toFetch: (sourceId) => db.rpc<SourceRow[]>("calendar_sources_to_fetch", { p_source: sourceId }),
    replace: (sourceId, busy) => db.rpc<{ code: string }>("replace_calendar_busy", { p_source: sourceId, p_busy: busy }),
    recordError: (sourceId, error) => db.rpc<{ code: string }>("record_calendar_error", { p_source: sourceId, p_error: error }),
    resolve: denoResolver(),
    origins: allowedOrigins(Deno.env.get("SITE_ORIGINS")),
    now: () => new Date(),
    log: (message) => console.error(message),
  }),
);
