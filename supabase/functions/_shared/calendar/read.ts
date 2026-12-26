// One own calendar read: fetched as fetch.ts does, and turned into busy times as ics.ts does. Used by
// save-calendar-source (once, on adding or replacing) and fetch-calendars (every half hour).
import type { AddressError, Resolve } from "./address.ts";
import { fetchCalendar } from "./fetch.ts";
import { type Busy, busyTimes } from "./ics.ts";

export interface ReadDeps {
  fetch?: typeof fetch;
  resolve: Resolve | null;
  now: () => Date;
  timeoutMs?: number;
}

export type ReadResult = { busy: Busy[]; kordis: boolean } | { error: AddressError };

export async function readCalendar(url: URL, deps: ReadDeps): Promise<ReadResult> {
  const fetched = await fetchCalendar(url, { fetch: deps.fetch, resolve: deps.resolve, timeoutMs: deps.timeoutMs });
  if ("error" in fetched) return fetched;
  try {
    return busyTimes(fetched.text, deps.now());
  } catch {
    return { error: "invalid" };
  }
}
