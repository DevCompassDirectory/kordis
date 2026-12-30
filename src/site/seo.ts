import type { MetaDescriptor } from "react-router";
import { i18next } from "~/core/i18n/i18n";
import type { TextKey } from "~/core/i18n/resources";
import { files, href } from "~/core/routing/paths";
// The image of a shared link (3.164). Vite gives it a name with a fingerprint, so a new image has a new
// address: WhatsApp and Telegram keep an image by its address and would otherwise show the old one.
import shareImage from "~/site/assets/og.png";
import { SITE_ORIGIN, searchEngines } from "~/site/config";

// The head of a page for search engines and for a shared link (ARCHITECTUUR 3.33): the title, the
// description, the fixed address, and the preview for a shared link. Every prerendered page builds
// its meta here, so no page writes its own version. While the site is closed for search engines,
// every page also says noindex, nofollow.

const t = (key: TextKey, values?: Record<string, string>) => i18next.t(key as never, values as never) as unknown as string;

/** The fixed address: the origin and the path, without a slash at the end and without a query. */
export function canonicalUrl(path: string): string {
  const clean = path.split(/[?#]/)[0]?.replace(/\/+$/, "") ?? "";
  return `${SITE_ORIGIN}${clean === "" ? "/" : clean}`;
}

/** The title in the pattern of the site: "{page} | Kordis". */
export function siteTitle(page: string): string {
  return t("site.meta.title", { page });
}

/** Tells search engines to leave a page out. */
export const noindex: MetaDescriptor = { name: "robots", content: "noindex, nofollow" };

/** The link in the head to the feed of Backstage. */
export const feedLink: MetaDescriptor = {
  tagName: "link",
  rel: "alternate",
  type: "application/rss+xml",
  title: t("site.meta.feed.title"),
  href: files.feed,
};

export interface PageMetaInput {
  /** The whole title, as it stands in the tab. */
  title: string;
  description: string;
  /** The path of the page, from href(). */
  path: string;
  type?: "website" | "article";
  extra?: MetaDescriptor[];
}

export function pageMeta({ title, description, path, type = "website", extra = [] }: PageMetaInput): MetaDescriptor[] {
  const url = canonicalUrl(path);
  return [
    { title },
    { name: "description", content: description },
    { tagName: "link", rel: "canonical", href: url },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:url", content: url },
    { property: "og:type", content: type },
    { property: "og:site_name", content: t("site.brand") },
    { property: "og:locale", content: "nl_NL" },
    // The image of a shared link, as WhatsApp, Telegram and LinkedIn show it (3.164). It needs a full address.
    { property: "og:image", content: `${SITE_ORIGIN}${shareImage}` },
    { property: "og:image:type", content: "image/png" },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { property: "og:image:alt", content: t("site.meta.image.alt") },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:image", content: `${SITE_ORIGIN}${shareImage}` },
    ...(searchEngines === "closed" ? [noindex] : []),
    ...extra,
  ];
}

export type SitePageKey =
  "home" | "features" | "featuresPeople" | "featuresPlanning" | "pricing" | "faq" | "contact" | "pilot" | "forCompanies" | "forWorkers" | "ownCrew" | "blog";

/** Home and Backstage have a whole title of their own; the other pages follow the pattern. */
const wholeTitle = new Set<SitePageKey>(["home", "blog"]);

/** The meta of a page of the site, with its texts from TEKSTEN-SITE 15. */
export function sitePageMeta(key: SitePageKey, extra: MetaDescriptor[] = []): MetaDescriptor[] {
  const title = t(`site.meta.${key}.title` as TextKey);
  const description = key === "blog" ? t("site.blog.description") : t(`site.meta.${key}.description` as TextKey);
  return pageMeta({ title: wholeTitle.has(key) ? title : siteTitle(title), description, path: href(key), extra });
}
