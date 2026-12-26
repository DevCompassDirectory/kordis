// The entry of save-calendar-source in Deno. Secrets at Supabase: CALENDAR_SECRET (the key for the addresses),
// SITE_ORIGINS. Deployed with the check of Supabase on the token: there is always a session.
import { denoResolver } from "../_shared/calendar/address.ts";
import { calendarKey } from "../_shared/calendar/crypto.ts";
import { createDb, rateLimitHit } from "../_shared/db.ts";
import { allowedOrigins } from "../_shared/http.ts";
import { sessionUser } from "../_shared/session.ts";
import { handle, type SaveResult } from "./handle.ts";

const url = Deno.env.get("SUPABASE_URL") ?? "";
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const db = createDb(url, serviceKey);
const origins = allowedOrigins(Deno.env.get("SITE_ORIGINS"));
const key = calendarKey(Deno.env.get("CALENDAR_SECRET")).catch(() => null);

Deno.serve((request) =>
  handle(request, {
    getUser: sessionUser(url, serviceKey),
    hit: rateLimitHit(db),
    key: () => key,
    save: (args) => db.rpc<SaveResult>("save_calendar_source", { ...args }),
    own: { origins: [url, ...origins], path: "/functions/v1/ical-feed" },
    resolve: denoResolver(),
    origins,
    now: () => new Date(),
  }),
);
