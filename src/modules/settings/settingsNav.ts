// The menu of Instellingen (H1 3, ARCHITECTUUR 3.42). Who sees which part comes from H1 3; a part stands
// in the menu once its page is built, as in the rail.
import type { ActiveParty } from "~/core/auth/activeParty";

export type SettingsRoute =
  | "settings"
  | "settingsOrg"
  | "settingsTeam"
  | "settingsRoles"
  | "settingsModules"
  | "settingsNotifications"
  | "settingsCalendar"
  | "settingsPrivacy";

export interface SettingsNavItem {
  route: SettingsRoute;
  labelKey: `settings.nav.${"account" | "org" | "team" | "roles" | "modules" | "notifications" | "agenda" | "privacy"}`;
}

const all: Array<SettingsNavItem & { show: (party: ActiveParty) => boolean }> =
  [
    { route: "settings", labelKey: "settings.nav.account", show: () => true },
    {
      route: "settingsOrg",
      labelKey: "settings.nav.org",
      show: (p) => p.role === "owner",
    },
    {
      route: "settingsTeam",
      labelKey: "settings.nav.team",
      show: (p) => p.role === "owner" && p.kind === "company",
    },
    {
      route: "settingsRoles",
      labelKey: "settings.nav.roles",
      // A company, or a sole trader who hires himself (H8).
      show: (p) => (p.role === "owner" || p.role === "planner") && (p.kind === "company" || p.canHostProjects),
    },
    {
      route: "settingsModules",
      labelKey: "settings.nav.modules",
      show: (p) => p.role === "owner",
    },
    {
      route: "settingsNotifications",
      labelKey: "settings.nav.notifications",
      show: () => true,
    },
    {
      route: "settingsCalendar",
      labelKey: "settings.nav.agenda",
      show: () => true,
    },
    {
      route: "settingsPrivacy",
      labelKey: "settings.nav.privacy",
      show: () => true,
    },
  ];

/** The settings pages that exist. A test keeps every key here equal to a route. */
export const builtSettings: ReadonlySet<SettingsRoute> = new Set<SettingsRoute>([
  "settings",
  "settingsOrg",
  "settingsTeam",
  "settingsRoles",
  "settingsModules",
  "settingsNotifications",
  "settingsCalendar",
  "settingsPrivacy",
]);

export function settingsNavigation(
  party: ActiveParty,
  built: ReadonlySet<SettingsRoute> = builtSettings,
): SettingsNavItem[] {
  return all
    .filter((item) => item.show(party) && built.has(item.route))
    .map(({ route, labelKey }) => ({ route, labelKey }));
}
