// Agenda koppelen (H6, step 3.4, DATABASE 3.5 and 12, ARCHITECTUUR 3.85). The state and Uitzetten go through
// the functions of the database (0065); a new address goes through create-calendar-feed, which gives it back
// once. The browser never sees an address again: only that there is one, since when and when it was fetched.
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { callWithSession } from "~/core/auth/session";
import type { FunctionResult } from "~/core/data/callFunction";
import { getSupabase } from "~/core/data/supabase";

function client() {
  const c = getSupabase();
  if (!c) throw new Error("Supabase is not configured");
  return c;
}

/** The functions of 0065 are not in the generated types until the migration is on the project. */
async function rpc<T>(name: string, args: Record<string, unknown>): Promise<T> {
  const { data, error } = await client().rpc(name as never, args as never);
  if (error) throw error;
  return data as T;
}

const statusSchema = z.discriminatedUnion("exists", [
  z.object({ exists: z.literal(false) }),
  z.object({ exists: z.literal(true), since: z.string(), lastFetched: z.string().nullable() }),
]);

export type CalendarFeedStatus = z.infer<typeof statusSchema>;

export interface CreatedFeed {
  url: string;
  since: string | null;
}

export function calendarFeedKey(projectId: string | null) {
  return ["calendarFeed", projectId ?? "own"] as const;
}

const args = (projectId: string | null) => (projectId ? { p_project: projectId } : {});

/** His address, or his address for this project. Null: not his to make (no longer manages it, or leaving). */
export function statusFrom(raw: unknown): CalendarFeedStatus | null {
  if (raw === null || raw === undefined) return null;
  const parsed = statusSchema.safeParse(raw);
  return parsed.success ? parsed.data : null;
}

export async function fetchCalendarFeedStatus(projectId: string | null): Promise<CalendarFeedStatus | null> {
  return statusFrom(await rpc<unknown>("calendar_feed_status", args(projectId)));
}

export function createCalendarFeed(projectId: string | null): Promise<FunctionResult<CreatedFeed>> {
  return callWithSession<CreatedFeed>("create-calendar-feed", projectId ? { projectId } : {});
}

export async function disableCalendarFeed(projectId: string | null): Promise<boolean> {
  return (await rpc<boolean | null>("disable_calendar_feed", args(projectId))) === true;
}

export function useCalendarFeedStatus(projectId: string | null, enabled = true) {
  return useQuery({ queryKey: calendarFeedKey(projectId), queryFn: () => fetchCalendarFeedStatus(projectId), enabled });
}
