import "@fontsource-variable/instrument-sans";
import type { ReactNode } from "react";
import { Links, Meta, Outlet, Scripts, ScrollRestoration } from "react-router";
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

// Replaced by the system pages in step 0.3.
export function ErrorBoundary() {
  return <main data-page="error" />;
}
