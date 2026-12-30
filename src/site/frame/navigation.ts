import type { TextKey } from "~/core/i18n/resources";
import { href } from "~/core/routing/paths";
import { BLOG_IN_MENU_FROM, type SiteMode, siteMode } from "~/site/config";
import { learnArticles, posts } from "~/site/content";
import { moduleTitleKey, siteModules } from "~/site/modules";

export interface NavLink {
  key: TextKey;
  to: string;
}

export interface NavGroup {
  key: TextKey;
  children: NavLink[];
}

export type NavItem = NavLink | NavGroup;

export const isGroup = (item: NavItem): item is NavGroup => "children" in item;

/** An anchor on Home, so it works from every page (B.4). */
const onHome = (anchor: string) => `${href("home")}#${anchor}`;

const audience: NavGroup = {
  key: "site.nav.audience",
  children: [
    { key: "site.nav.audience.companies", to: href("forCompanies") },
    { key: "site.nav.audience.workers", to: href("forWorkers") },
    { key: "site.nav.audience.crew", to: href("ownCrew") },
  ],
};

/**
 * Functies (O.18): Zo werkt het (the walkthrough on Home, since O.28), Alle functies, then every module with a page of its own. The list comes from site/modules.ts,
 * so a module that gets its page appears here by itself. No line under a link, as Voor wie (B.4).
 */
const features: NavGroup = {
  key: "site.nav.features",
  children: [
    { key: "site.nav.how", to: onHome("hoe") },
    { key: "site.nav.features.all", to: href("features") },
    ...siteModules.filter((module) => module.page).map((module) => ({ key: moduleTitleKey(module.key), to: module.page! })),
  ],
};

const blogShown = (postCount: number) => postCount >= BLOG_IN_MENU_FROM;

/**
 * The links in the header of E (B.4): Functies (with Zo werkt het first, O.28) and Voor wie as small sheets, Prijzen, and Backstage
 * from three articles (O.27, ARCHITECTUUR 3.162). Inloggen stands apart.
 */
export function siteNavigation(postCount = posts.length + learnArticles.length): NavItem[] {
  return [
    features,
    audience,
    { key: "site.nav.pricing", to: href("pricing") },
    ...(blogShown(postCount) ? [{ key: "site.nav.blog" as const, to: href("blog") }] : []),
  ];
}

/** The links in the sheet Menu: those of the header, with Backstage from three articles, then the questions and Contact. */
export function sheetNavigation(postCount = posts.length + learnArticles.length): NavItem[] {
  return [...siteNavigation(postCount), { key: "site.nav.faq", to: href("faq") }, { key: "site.nav.contact", to: href("contact") }];
}

/** The columns of the footer of E (B.5), after the column with the wordmark. */
export function footerNavigation(postCount = posts.length + learnArticles.length, mode: SiteMode = siteMode): NavGroup[] {
  return [
    {
      key: "site.footer.kordis",
      children: [
        { key: "site.nav.how", to: onHome("hoe") },
        { key: "site.footer.board", to: onHome("planbord") },
        { key: "site.footer.dossier", to: onHome("dossier") },
        // After the pilot the anchor stays, so old links work; only its name changes (B.12).
        { key: mode === "pilot" ? "site.footer.pilot" : "site.footer.pilot.open", to: onHome("pilot") },
        { key: "site.nav.pricing", to: href("pricing") },
        { key: "site.nav.faq", to: href("faq") },
        ...(blogShown(postCount) ? [{ key: "site.nav.blog" as const, to: href("blog") }] : []),
        { key: "site.nav.contact", to: href("contact") },
      ],
    },
    { key: "site.footer.audience", children: audience.children },
    { key: "site.footer.label", children: legalNavigation },
  ];
}

/** The five legal pages, in the footer. */
export const legalNavigation: NavLink[] = [
  { key: "site.footer.terms", to: href("terms") },
  { key: "site.footer.privacy", to: href("privacy") },
  { key: "site.footer.imprint", to: href("imprint") },
  { key: "site.footer.dpa", to: href("dpa") },
  { key: "site.footer.cookies", to: href("cookies") },
];
