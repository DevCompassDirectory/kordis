// Where someone wanted to go before logging in (C1 8). It lives in the storage of this tab, never in
// the link, and only a path of the app or of a link page counts, so nobody can send someone to another
// site through a link to the login page.
import { paths } from "~/core/routing/paths";

export const returnKey = "kordis-return";

const patterns = Object.values(paths)
  .filter((route) => route.kind === "app" || route.kind === "link")
  .map((route) => new RegExp(`^${route.path.replace(/:[A-Za-z]+/g, "[A-Za-z0-9_-]{1,200}")}/?$`));

/** The path, with its query, when it belongs to the app or a link page; otherwise null. */
export function safeReturn(value: string | null | undefined): string | null {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return null;
  let url: URL;
  try {
    url = new URL(value, "https://kordis.invalid");
  } catch {
    return null;
  }
  if (url.origin !== "https://kordis.invalid") return null;
  return patterns.some((pattern) => pattern.test(url.pathname)) ? `${url.pathname}${url.search}` : null;
}

function storage(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.sessionStorage;
  } catch {
    return null;
  }
}

/** Remember the page that asked for a session. A path that does not count is not kept. */
export function rememberReturn(path: string): void {
  const safe = safeReturn(path);
  if (safe) storage()?.setItem(returnKey, safe);
}

/** The page to go back to, if there is one that counts. */
export function readReturn(): string | null {
  return safeReturn(storage()?.getItem(returnKey));
}

/** Forget the page to go back to, once someone is on their way. */
export function clearReturn(): void {
  storage()?.removeItem(returnKey);
}

/** Whether the page to go back to is a link page (D2 to D5): then C1 says so. */
export function returnIsLink(): boolean {
  const value = safeReturn(storage()?.getItem(returnKey));
  if (!value) return false;
  return Object.values(paths)
    .filter((route) => route.kind === "link")
    .some((route) => new RegExp(`^${route.path.replace(/:[A-Za-z]+/g, "[A-Za-z0-9_-]{1,200}")}/?$`).test(value.split("?")[0]!));
}
