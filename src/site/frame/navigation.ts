import { Building2, HardHat, type LucideIcon, Users } from "lucide-react";
import type { TextKey } from "~/core/i18n/resources";
import { href } from "~/core/routing/paths";
import { BLOG_IN_MENU_FROM } from "~/site/config";
import { learnArticles, posts } from "~/site/content";

export interface NavLink {
  key: TextKey;
  to: string;
  /** In a menu that opens: an icon and a short line under the name. */
  icon?: LucideIcon;
  body?: TextKey;
  /** Opens the large menu of the features instead of going straight to the page. */
  menu?: "features";
}

export interface NavGroup {
  key: TextKey;
  children: NavLink[];
}

export type NavItem = NavLink | NavGroup;

export const isGroup = (item: NavItem): item is NavGroup => "children" in item;

/** The links of the header, in the order of COMPONENTS 7.1. Inloggen comes with M0. */
export function siteNavigation(postCount = posts.length + learnArticles.length): NavItem[] {
  return [
    { key: "site.nav.features", to: href("features"), menu: "features" },
    {
      key: "site.nav.audience",
      children: [
        {
          key: "site.nav.audience.companies",
          to: href("forCompanies"),
          icon: Building2,
          body: "site.nav.audience.companies.body",
        },
        {
          key: "site.nav.audience.workers",
          to: href("forWorkers"),
          icon: HardHat,
          body: "site.nav.audience.workers.body",
        },
        {
          key: "site.nav.audience.crew",
          to: href("ownCrew"),
          icon: Users,
          body: "site.nav.audience.crew.body",
        },
      ],
    },
    { key: "site.nav.pricing", to: href("pricing") },
    ...(postCount >= BLOG_IN_MENU_FROM ? [{ key: "site.nav.blog" as const, to: href("blog") }] : []),
    { key: "site.nav.faq", to: href("faq") },
    { key: "site.nav.contact", to: href("contact") },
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
