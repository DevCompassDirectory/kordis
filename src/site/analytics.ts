import { countedPath } from "~shared/analytics.ts";

// The own count of visits (ARCHITECTUUR 3.31, COMPONENTS 7.5). Only SiteFrame and PrimaryCta call
// this. It sends the page to track-visit and keeps nothing in the browser: no cookie, nothing in the
// storage, no number that recognises a visitor. It counts nothing in npm run dev, in the tests, or
// without the address of the project. A link page, the app and the admin never count.

const env = import.meta.env;
let base: string | null =
  !env.DEV && env.MODE !== "test"
    ? ((env.VITE_SUPABASE_URL as string | undefined) ?? null)
    : null;
let first = true;

/** For the tests: turn the count on with the address of a project, or off with null. */
export function setTracking(url: string | null): void {
  base = url;
  first = true;
}

function device(): "mobile" | "desktop" {
  return typeof window !== "undefined" &&
    window.matchMedia?.("(max-width: 767px)").matches
    ? "mobile"
    : "desktop";
}

/** The domain someone came from, on the first page only. The own site is no origin. */
function referrer(): string | null {
  try {
    const host = new URL(document.referrer).hostname.toLowerCase();
    return host && host !== window.location.hostname ? host : null;
  } catch {
    return null;
  }
}

function send(body: Record<string, unknown>): void {
  if (!base) return;
  void fetch(`${base}/functions/v1/track-visit`, {
    method: "POST",
    keepalive: true,
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  }).catch(() => undefined);
}

/** One count for a page that is looked at, on opening and on every step inside the site. */
export function trackPage(pathname: string): void {
  const path = countedPath(pathname);
  if (!base || !path) return;
  const entry = first;
  first = false;
  send({ path, entry, referrer: entry ? referrer() : null, device: device() });
}

/** One count for a click on the primary action, with the place of the button. */
export function trackCta(pathname: string, placement: string): void {
  const path = countedPath(pathname);
  if (!base || !path || !/^[a-z0-9-]{1,60}$/.test(placement)) return;
  send({
    path,
    entry: false,
    referrer: null,
    device: device(),
    cta: placement,
  });
}
