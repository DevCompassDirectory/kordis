// The menu of the admin (T1 to T5, PAGINALIJST T). A part is listed once its page is built.
import type { TextKey } from "~/core/i18n/resources";

/** The pages of the admin without a parameter in their path. More come with B.2 to B.5. */
export type AdminRoute = "admin" | "adminVisits" | "adminPosts" | "adminErrors" | "adminNewsletter" | "adminAdmins" | "adminSettings" | "adminCertificates" | "adminReports";

export interface AdminNavItem {
  route: AdminRoute;
  labelKey: TextKey;
  icon: "overview" | "visits" | "posts" | "errors" | "newsletter" | "admins" | "settings" | "certificates" | "reports";
}

export const adminNavigation: AdminNavItem[] = [
  { route: "admin", labelKey: "admin.nav.overview", icon: "overview" },
  { route: "adminVisits", labelKey: "admin.nav.visits", icon: "visits" },
  { route: "adminPosts", labelKey: "admin.nav.posts", icon: "posts" },
  { route: "adminNewsletter", labelKey: "admin.nav.newsletter", icon: "newsletter" },
  { route: "adminCertificates", labelKey: "admin.nav.certificates", icon: "certificates" },
  { route: "adminReports", labelKey: "admin.nav.reports", icon: "reports" },
  { route: "adminErrors", labelKey: "admin.nav.errors", icon: "errors" },
  { route: "adminAdmins", labelKey: "admin.nav.admins", icon: "admins" },
  { route: "adminSettings", labelKey: "admin.nav.settings", icon: "settings" },
];
