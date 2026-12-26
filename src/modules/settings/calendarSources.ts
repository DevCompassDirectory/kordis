// Je eigen agenda's in Kordis (H6 10, step P.17, PL-11). The list comes from my_calendar_sources() without the
// address: the browser can never read it, not even his own (0070). Switching on and off and the name go through
// set_calendar_source, removing through remove_calendar_source. Adding and replacing the address go through the
// edge function save-calendar-source, which fetches the calendar once and keeps nothing when that does not work.
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { callWithSession } from "~/core/auth/session";
import type { FunctionResult } from "~/core/data/callFunction";
import { getSupabase } from "~/core/data/supabase";
import type { TextKey } from "~/core/i18n/resources";

function client() {
  const c = getSupabase();
  if (!c) throw new Error("Supabase is not configured");
  return c;
}

export const providers = ["icloud", "google", "outlook", "other"] as const;
export type Provider = (typeof providers)[number];

const sourceErrors = [
  "invalid",
  "not_found",
  "address",
  "too_large",
  "timeout",
] as const;

const sourceSchema = z.object({
  id: z.string(),
  name: z.string(),
  provider: z.enum(providers).catch("other"),
  counts: z.boolean(),
  lastFetchedAt: z.string().nullable(),
  errorCode: z.enum(sourceErrors).nullable().catch(null),
  errorSince: z.string().nullable(),
});

export type CalendarSource = z.infer<typeof sourceSchema>;

export const calendarSourcesKey = ["calendarSources"] as const;

/** His calendars, in the order of the database (by name). A row that does not fit is left out. */
export function sourcesFrom(raw: unknown): CalendarSource[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((row) => {
    const parsed = sourceSchema.safeParse(row);
    return parsed.success ? [parsed.data] : [];
  });
}

export async function fetchCalendarSources(): Promise<CalendarSource[]> {
  const { data, error } = await client().rpc("my_calendar_sources");
  if (error) throw error;
  return sourcesFrom(data);
}

export function useCalendarSources() {
  return useQuery({
    queryKey: calendarSourcesKey,
    queryFn: fetchCalendarSources,
  });
}

export type SetResult =
  { code: "ok"; fetch: boolean } | { code: "not_found" | "invalid" };

function setResultFrom(raw: unknown): SetResult {
  const row = (raw ?? {}) as { code?: unknown; fetch?: unknown };
  if (row.code === "ok") return { code: "ok", fetch: row.fetch === true };
  return { code: row.code === "invalid" ? "invalid" : "not_found" };
}

/** On or off. Off drops its busy times in the same step; fetch true means it was just switched on. */
export async function setCounts(
  sourceId: string,
  counts: boolean,
): Promise<SetResult> {
  const { data, error } = await client().rpc("set_calendar_source", {
    p_source: sourceId,
    p_name: null as never,
    p_counts: counts,
  });
  if (error) throw error;
  return setResultFrom(data);
}

/** A new name, only for him. */
export async function renameSource(
  sourceId: string,
  name: string,
): Promise<SetResult> {
  const { data, error } = await client().rpc("set_calendar_source", {
    p_source: sourceId,
    p_name: name.trim(),
    p_counts: null as never,
  });
  if (error) throw error;
  return setResultFrom(data);
}

/** Removing takes the address and the busy times of that calendar with it. */
export async function removeSource(sourceId: string): Promise<boolean> {
  const { data, error } = await client().rpc("remove_calendar_source", {
    p_source: sourceId,
  });
  if (error) throw error;
  return ((data ?? {}) as { code?: unknown }).code === "ok";
}

/** Adding (no sourceId) or replacing the address of a calendar. The address is sent once and never comes back. */
export function saveCalendarSource(input: {
  sourceId: string | null;
  name?: string;
  address: string;
}): Promise<FunctionResult<{ sourceId: string }>> {
  const body: Record<string, unknown> = {
    sourceId: input.sourceId,
    address: input.address.trim(),
  };
  if (input.name !== undefined) body.name = input.name.trim();
  return callWithSession("save-calendar-source", body);
}

/**
 * Fetch one calendar now, after it was switched on again. The contract of fetch-calendars is the other half of
 * P.17 and may still change: keep the call here, in one place. A failure says nothing: the list shows the state
 * (Bezig met ophalen, then the time it was fetched or since when it fails).
 */
export async function fetchSourceNow(sourceId: string): Promise<void> {
  try {
    await callWithSession("fetch-calendars", { sourceId });
  } catch {
    // Silent on purpose (H6 10): the row tells what happened at the next look.
  }
}

/** The text for a code of save-calendar-source. Under each one stands calendar.source.error.nothingSaved. */
export function saveErrorKey(error: {
  code: string;
  reason?: string;
}): TextKey {
  // The codes of this function may come as the code itself, or as invalid_input with a reason.
  const code =
    (error.code === "invalid_input" || error.code === "conflict") && error.reason
      ? error.reason
      : error.code;
  switch (code) {
    case "invalid":
    case "invalid_input":
      return "calendar.source.error.invalid";
    case "not_found":
      return "calendar.source.error.notFound";
    case "address":
      return "calendar.source.error.address";
    case "too_large":
      return "calendar.source.error.tooLarge";
    case "timeout":
      return "calendar.source.error.timeout";
    case "own":
      return "calendar.source.error.own";
    case "too_many":
      return "calendar.source.error.tooMany";
    case "unavailable":
      return "calendar.source.error.unavailable";
    default:
      return "common.error.generic";
  }
}
