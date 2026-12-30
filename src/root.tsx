import "@fontsource-variable/public-sans/wght.css";
import { type ReactNode, useEffect, useState, useSyncExternalStore } from "react";
import { Links, Meta, Outlet, Scripts, ScrollRestoration, useMatches, useRouteError } from "react-router";
import { hasStoredSession } from "./core/auth/storedSession";
import { newReference, reportError } from "./core/data/reportError";
import { ErrorMessage, NotFound } from "./core/patterns";
import { href } from "./core/routing/paths";
import { isNotFound } from "./core/routing/notFound";
import { useText } from "./core/i18n/useText";
import { SiteFrame } from "./site/frame/SiteFrame";
import { siteTitle } from "./site/seo";
import "./core/i18n/i18n";
import stylesheet from "./index.css?url";

export const links = () => [
  { rel: "stylesheet", href: stylesheet },
  { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
];

/**
 * The head of a page without a meta of its own: an unknown address, the pages behind a link, the app.
 * Search engines leave them out (ARCHITECTUUR 3.33). Every prerendered page has its own, through site/seo.ts.
 */
export function meta() {
  return [{ name: "robots", content: "noindex, nofollow" }];
}

// Sets the chosen theme before the first paint, so there is no flash (ARCHITECTUUR 3.1).
// Without a choice the device decides, through prefers-color-scheme in index.css.
const themeScript = `(function(){try{var t=localStorage.getItem("kordis-theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}})();`;

export function Layout({ children }: { children: ReactNode }) {
  return (
    // The theme script sets data-theme before React starts, so that attribute differs on purpose.
    // This only silences the attributes of <html> itself, not its children.
    <html lang="nl" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

// Shown while an app page loads in the browser. Stays empty until the loading states of M0.
export function HydrateFallback() {
  return null;
}

const noSubscribe = () => () => undefined;

/**
 * The system pages (I1, I3; ARCHITECTUUR 3.37). An unknown address and notFound() give the same page,
 * I1: does not exist and may not be seen are one answer. Anything else is I3, reported once with a
 * reference. Both keep the header of the site, so the menu stays; the app gets its own frame at 0.6.
 */
export function ErrorBoundary() {
  const error = useRouteError();
  const matches = useMatches();
  const signedIn = useSyncExternalStore(noSubscribe, hasStoredSession, () => false);
  const [reference] = useState(newReference);
  const missing = isNotFound(error);
  const last = matches.at(-1)?.id;
  const route = last && last !== "root" ? `/${last}` : null;
  useEffect(() => {
    if (!missing) reportError(error, route, reference);
  }, [error, missing, route, reference]);
  // The fallback page of the host is empty (HydrateFallback). Drawing the same empty page while
  // hydrating, and the system page right after, keeps React from throwing away the whole page.
  const hydrated = useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );
  const text = useText();
  if (!hydrated) return null;
  const links = { signedIn, startHref: href("start"), homeHref: href("home"), contactHref: href("contact") };
  return (
    <SiteFrame page={missing ? "not-found" : "error"} fill>
      {/* The tab says the plain name, without the joke of the page (O.29). */}
      <title>{siteTitle(text(missing ? "system.notFound.docTitle" : "system.error.docTitle"))}</title>
      {missing ? <NotFound {...links} /> : <ErrorMessage {...links} reference={reference} onRetry={() => window.location.reload()} />}
    </SiteFrame>
  );
}
