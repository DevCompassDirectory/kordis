// The settings of the site, in one place (KORDIS-COMPONENTS 7.1).

export type SiteMode = "pilot" | "open";

/** During the pilot every primary action goes to the pilot sign-up. Change it here and they all change. */
export const siteMode: SiteMode = "pilot";

/** Backstage is in the menu from three articles on (COMPONENTS 7.1). The number comes from content/uitleg and content/blog. */
export const BLOG_IN_MENU_FROM = 3;

/**
 * The address of the site, for the fixed address of a page, the list for search engines and the feed
 * (ARCHITECTUUR 3.33). Change it here when the own domain comes.
 */
export const SITE_ORIGIN = "https://kordis-iota.vercel.app";

export type SearchEngines = "closed" | "open";

/**
 * Whether search engines may take the site up (ARCHITECTUUR 3.33). While closed every page says
 * noindex, nofollow, and robots.txt does not point to the list of pages. Pascal opens it; change only here.
 */
export const searchEngines: SearchEngines = "closed";
