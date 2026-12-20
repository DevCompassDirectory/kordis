// The settings of the site, in one place (KORDIS-COMPONENTS 7.1).

export type SiteMode = "pilot" | "open";

/** During the pilot every primary action goes to the pilot sign-up. Change it here and they all change. */
export const siteMode: SiteMode = "pilot";

/** Backstage is in the menu from three articles on (COMPONENTS 7.1). The number comes from content/uitleg and content/blog. */
export const BLOG_IN_MENU_FROM = 3;
