import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { isPrerendered, paths, type RouteKey } from "~/core/routing/paths";
import { entries } from "~/site/blog";
import { SITE_ORIGIN, searchEngines } from "~/site/config";
import { feedXml, robotsTxt, sitemapEntries, sitemapXml } from "~/site/files/build";
import { canonicalUrl, pageMeta, type SitePageKey, sitePageMeta, siteTitle } from "~/site/seo";

const siteKeys: SitePageKey[] = [
  "home",
  "features",
  "featuresPeople",
  "featuresPlanning",
  "pricing",
  "faq",
  "contact",
  "pilot",
  "forCompanies",
  "forWorkers",
  "ownCrew",
  "blog",
];
const find = (meta: ReturnType<typeof pageMeta>, test: (tag: Record<string, unknown>) => boolean) =>
  meta.find((tag) => test(tag as Record<string, unknown>)) as Record<string, string> | undefined;

describe("search engines (V.18)", () => {
  it("is closed for search engines until Pascal opens it", () => {
    expect(searchEngines).toBe("closed");
  });

  it("gives every page of the site a title, a description, a fixed address and noindex while closed", () => {
    for (const key of siteKeys) {
      const meta = sitePageMeta(key);
      const title = find(meta, (tag) => "title" in tag && !("tagName" in tag))?.title;
      expect(title, key).toBeTruthy();
      expect(find(meta, (tag) => tag.name === "description")?.content, key).toBeTruthy();
      expect(find(meta, (tag) => tag.rel === "canonical")?.href, key).toBe(canonicalUrl(paths[key].path));
      expect(find(meta, (tag) => tag.name === "robots")?.content, key).toBe("noindex, nofollow");
      if (key !== "home" && key !== "blog") expect(title, key).toMatch(/ \| Kordis$/);
    }
  });

  it("gives every page the image of a shared link, with its full address, size and description (3.164)", () => {
    for (const key of siteKeys) {
      const meta = sitePageMeta(key);
      expect(find(meta, (tag) => tag.property === "og:image")?.content, key).toMatch(new RegExp(`^${SITE_ORIGIN}/.*og.*\\.png$`));
      expect(find(meta, (tag) => tag.property === "og:image:width")?.content, key).toBe("1200");
      expect(find(meta, (tag) => tag.property === "og:image:height")?.content, key).toBe("630");
      expect(find(meta, (tag) => tag.property === "og:image:alt")?.content, key).toBeTruthy();
      expect(find(meta, (tag) => tag.name === "twitter:card")?.content, key).toBe("summary_large_image");
    }
    expect(existsSync("src/site/assets/og.png")).toBe(true);
  });

  it("writes a fixed address without a slash at the end and without a query", () => {
    expect(canonicalUrl("/")).toBe(`${SITE_ORIGIN}/`);
    expect(canonicalUrl("/functies/")).toBe(`${SITE_ORIGIN}/functies`);
    expect(canonicalUrl("/blog?categorie=uitleg")).toBe(`${SITE_ORIGIN}/blog`);
    expect(siteTitle("Prijzen")).toBe("Prijzen | Kordis");
  });

  it("lists every prerendered page and every entry, and no link page, no /leren and no parameter", () => {
    const list = sitemapEntries().map((entry) => entry.path);
    const pages = (Object.keys(paths) as RouteKey[]).filter((key) => isPrerendered(key) && !paths[key].path.includes(":")).map((key) => paths[key].path);
    expect(list).toEqual([...pages, ...entries.map((entry) => `/blog/${entry.slug}`)]);
    expect(list.some((path) => path.startsWith("/leren") || path.includes(":") || path.startsWith("/nieuwsbrief"))).toBe(false);
    expect(sitemapEntries().find((entry) => entry.path === "/privacy")?.lastmod).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(sitemapXml()).toContain(`<loc>${SITE_ORIGIN}/blog</loc>`);
  });

  it("puts every entry in the feed, the newest first, with escaped text", () => {
    const feed = feedXml();
    expect(feed.match(/<item>/g)).toHaveLength(entries.length);
    expect(feed.indexOf(entries[0]!.meta.title.replace(/'/g, "&apos;"))).toBeLessThan(feed.indexOf("</item>"));
    expect(feed).not.toMatch(/<description>[^<]*'[^<]*<\/description>/);
    expect(feedXml([])).not.toContain("<item>");
  });

  it("points robots.txt to the list of pages only when the site is open", () => {
    expect(robotsTxt("closed")).toBe("User-agent: *\nAllow: /\n");
    expect(robotsTxt("open")).toContain(`Sitemap: ${SITE_ORIGIN}/sitemap.xml`);
  });

  it("shows no concept on the site", () => {
    expect(entries.every((entry) => !entry.meta.draft)).toBe(true);
  });
});
