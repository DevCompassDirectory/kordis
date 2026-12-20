import { i18next } from "~/core/i18n/i18n";
import { files, href, isPrerendered, paths, type RouteKey } from "~/core/routing/paths";
import { type Entry, entries, entryDay, entryHref } from "~/site/blog";
import { searchEngines, SITE_ORIGIN } from "~/site/config";
import { legalPages, legalText } from "~/site/legal";
import { canonicalUrl } from "~/site/seo";

// The list of pages for search engines, the feed of Backstage and robots.txt (ARCHITECTUUR 3.33).
// Built in advance from the register and the content, so they always match the pages that are built.
// A link page, a concept and the old /leren addresses never stand in them.

export interface SitemapEntry {
  path: string;
  lastmod?: string;
}

function escapeXml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}

/** Every page that is built in advance: the site and legal pages without a parameter, and every entry of Backstage. */
export function sitemapEntries(list: Entry[] = entries): SitemapEntry[] {
  const legalDay = new Map<string, string>(legalPages.map((page) => [href(page.route), legalText(page.document).meta.effectiveFrom]));
  const pages = (Object.keys(paths) as RouteKey[])
    .filter((key) => isPrerendered(key) && !paths[key].path.includes(":"))
    .map((key) => {
      const path = paths[key].path;
      const lastmod = legalDay.get(path);
      return lastmod ? { path, lastmod } : { path };
    });
  return [...pages, ...list.map((entry) => ({ path: entryHref(entry.slug), lastmod: entryDay(entry) }))];
}

export function sitemapXml(list: SitemapEntry[] = sitemapEntries()): string {
  const urls = list
    .map(
      (entry) =>
        `  <url>\n    <loc>${escapeXml(canonicalUrl(entry.path))}</loc>${entry.lastmod ? `\n    <lastmod>${entry.lastmod}</lastmod>` : ""}\n  </url>`,
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

/** A day as RSS wants it, at noon in Amsterdam time so it never moves to another day. */
function rssDate(day: string): string {
  return new Date(`${day}T12:00:00+01:00`).toUTCString();
}

/** RSS 2.0 with every entry of Backstage, the newest first (the order of Backstage itself). */
export function feedXml(list: Entry[] = entries): string {
  const t = (key: string) => i18next.t(key as never) as unknown as string;
  const items = list
    .map((entry) => {
      const url = canonicalUrl(entryHref(entry.slug));
      return [
        "    <item>",
        `      <title>${escapeXml(entry.meta.title)}</title>`,
        `      <link>${escapeXml(url)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(url)}</guid>`,
        `      <description>${escapeXml(entry.meta.description)}</description>`,
        `      <pubDate>${rssDate(entryDay(entry))}</pubDate>`,
        "    </item>",
      ].join("\n");
    })
    .join("\n");
  const newest = list[0] ? `\n    <lastBuildDate>${rssDate(entryDay(list[0]))}</lastBuildDate>` : "";
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(t("site.meta.feed.title"))}</title>
    <link>${escapeXml(canonicalUrl(href("blog")))}</link>
    <atom:link href="${escapeXml(`${SITE_ORIGIN}${files.feed}`)}" rel="self" type="application/rss+xml" />
    <description>${escapeXml(t("site.blog.description"))}</description>
    <language>nl</language>${newest}
${items}
  </channel>
</rss>
`;
}

/**
 * Everything may be read, so a search engine sees the noindex on every page while the site is closed.
 * Only when it is open does robots.txt point to the list of pages.
 */
export function robotsTxt(mode = searchEngines): string {
  const lines = ["User-agent: *", "Allow: /"];
  if (mode === "open") lines.push("", `Sitemap: ${SITE_ORIGIN}${files.sitemap}`);
  return `${lines.join("\n")}\n`;
}

export function fileResponse(body: string, type: string): Response {
  return new Response(body, { headers: { "Content-Type": `${type}; charset=utf-8` } });
}
