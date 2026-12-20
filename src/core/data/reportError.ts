// An unexpected error goes to report-error, cleaned before it leaves (ARCHITECTUUR 3.37, I3). The page
// shows the reference, so someone can pass it on. Nothing is sent in npm run dev, in the tests, or
// without the address of the project. No session, no address of the page: only its pattern.
import { cleanStack, scrub } from "~shared/clientErrorClean.ts";

const env = import.meta.env;
let base: string | null = !env.DEV && env.MODE !== "test" ? ((env.VITE_SUPABASE_URL as string | undefined) ?? null) : null;
let sent = 0;

/** For the tests: send to the address of a project, or nothing with null. */
export function setReporting(url: string | null): void {
  base = url;
  sent = 0;
}

const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** Eight characters without 0, O, 1 and I, so it can be read out over the phone. */
export function newReference(): string {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join("");
}

function browser(agent: string): "chrome" | "safari" | "firefox" | "edge" | "other" {
  if (/Edg\//.test(agent)) return "edge";
  if (/Firefox\//.test(agent)) return "firefox";
  if (/Chrome\//.test(agent)) return "chrome";
  if (/Safari\//.test(agent)) return "safari";
  return "other";
}

/**
 * Report an error and give its reference. route is the pattern of the page, such as /projecten/:id,
 * never the address itself, which can hold a token. At most ten reports per page load.
 */
export function reportError(error: unknown, route: string | null = null, reference: string = newReference()): string {
  if (!base || sent >= 10 || typeof window === "undefined") return reference;
  sent += 1;
  const message = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
  const stack = error instanceof Error ? (error.stack ?? null) : null;
  const body = {
    reference,
    message: scrub(message).slice(0, 300) || "Error",
    stack: cleanStack(stack),
    route: route && /^\/[A-Za-z0-9/:_.*-]*$/.test(route) ? route.slice(0, 200) : null,
    release: __RELEASE__,
    browser: browser(navigator.userAgent),
    device: window.matchMedia?.("(max-width: 767px)").matches ? "mobile" : "desktop",
  };
  void fetch(`${base}/functions/v1/report-error`, {
    method: "POST",
    keepalive: true,
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  }).catch(() => undefined);
  return reference;
}
