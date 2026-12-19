// The settings of the site, in one place (KORDIS-COMPONENTS 7.1).

export type SiteMode = "pilot" | "open";

/** During the pilot every primary action goes to the pilot sign-up. Change it here and they all change. */
export const siteMode: SiteMode = "pilot";

/** The blog is in the menu from three posts on (COMPONENTS 7.1). It has none yet. */
export const blogPostCount = 0;
export const BLOG_IN_MENU_FROM = 3;
