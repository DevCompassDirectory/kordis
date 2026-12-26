// Fetching an own calendar (H6 10): at most 10 seconds in all, at most 5 MB, at most 3 redirects, each one checked
// again like the address itself, so a redirect never leads into an own network or away from https. What comes back
// must be a calendar. The address is never in an error or a log.
import { type AddressError, checkAddress, type Resolve } from "./address.ts";

export const FETCH_TIMEOUT_MS = 10_000;
export const MAX_CALENDAR_BYTES = 5 * 1024 * 1024;
export const MAX_REDIRECTS = 3;

export interface FetchOptions {
  fetch?: typeof fetch;
  resolve: Resolve | null;
  timeoutMs?: number;
  maxBytes?: number;
}

export type FetchResult = { text: string } | { error: AddressError };

class Timeout extends Error {}
class TooLarge extends Error {}

async function readBody(response: Response, maxBytes: number, aborted: Promise<never>): Promise<string> {
  const length = Number(response.headers.get("content-length") ?? "");
  if (Number.isFinite(length) && length > maxBytes) {
    await response.body?.cancel().catch(() => undefined);
    throw new TooLarge();
  }
  if (!response.body) return "";
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await Promise.race([reader.read(), aborted]);
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) throw new TooLarge();
      chunks.push(value);
    }
  } catch (error) {
    await reader.cancel().catch(() => undefined);
    throw error;
  }
  const bytes = new Uint8Array(size);
  let at = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, at);
    at += chunk.byteLength;
  }
  return new TextDecoder("utf-8").decode(bytes);
}

/** True when the text is an iCalendar file. */
export function looksLikeCalendar(text: string): boolean {
  return /^BEGIN:VCALENDAR\b/i.test(text.replace(/^\uFEFF/, "").trimStart());
}

export async function fetchCalendar(start: URL, options: FetchOptions): Promise<FetchResult> {
  const doFetch = options.fetch ?? fetch;
  const maxBytes = options.maxBytes ?? MAX_CALENDAR_BYTES;
  const controller = new AbortController();
  let rejectAborted: (error: Error) => void = () => undefined;
  const aborted = new Promise<never>((_, reject) => {
    rejectAborted = reject;
  });
  aborted.catch(() => undefined);
  const timer = setTimeout(() => {
    controller.abort();
    rejectAborted(new Timeout());
  }, options.timeoutMs ?? FETCH_TIMEOUT_MS);

  try {
    let url = start;
    for (let hop = 0; ; hop++) {
      const checked = await Promise.race([checkAddress(url, options.resolve), aborted]);
      if (checked) return { error: checked };
      const response = await Promise.race([
        doFetch(url.href, {
          method: "GET",
          redirect: "manual",
          signal: controller.signal,
          headers: { Accept: "text/calendar, text/plain;q=0.9, */*;q=0.1", "User-Agent": "Kordis-Agenda/1.0" },
        }),
        aborted,
      ]);
      if (response.status >= 300 && response.status < 400) {
        await response.body?.cancel().catch(() => undefined);
        const location = response.headers.get("location");
        if (!location) return { error: "not_found" };
        if (hop >= MAX_REDIRECTS) return { error: "address" };
        try {
          url = new URL(location, url);
        } catch {
          return { error: "address" };
        }
        continue;
      }
      if (!response.ok) {
        await response.body?.cancel().catch(() => undefined);
        return { error: response.status === 408 || response.status === 504 ? "timeout" : "not_found" };
      }
      const text = await readBody(response, maxBytes, aborted);
      return looksLikeCalendar(text) ? { text } : { error: "invalid" };
    }
  } catch (error) {
    if (error instanceof TooLarge) return { error: "too_large" };
    if (error instanceof Timeout || controller.signal.aborted) return { error: "timeout" };
    return { error: "not_found" };
  } finally {
    clearTimeout(timer);
  }
}
