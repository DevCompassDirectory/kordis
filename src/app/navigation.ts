// The navigation of the app (COMPONENTS 5.4, ARCHITECTUUR 3.40). It follows the company you work for,
// not the user: what kind it is, whether it hires, and your role in it (E00 1).
import type { ActiveParty } from "~/core/auth/activeParty";
import { hasPermission, type PermissionKey } from "~/core/auth/permissions";
import type { RouteKey } from "~/core/routing/paths";

export type NavIcon =
  | "start"
  | "projects"
  | "planBoard"
  | "inquiries"
  | "dossiers"
  | "network"
  | "passport"
  | "jobs"
  | "clients"
  | "agenda"
  | "crewRequests"
  | "crew"
  | "messages"
  | "signing"
  | "notifications"
  | "terms"
  | "settings";

export interface NavItem {
  route: RouteKey;
  labelKey: `app.nav.${NavIcon}`;
  icon: NavIcon;
  /**
   * Where it stands in the rail (O.38, COMPONENTS 5.4): home without a heading, then Plannen and Mensen for a
   * company, Werk and Inhuren for a sole trader, Mijn mensen, Voor jou, and Instellingen at the bottom.
   */
  group: "home" | "plan" | "people" | "work" | "hire" | "mine" | "everyone" | "footer";
  counter?: "messages" | "signatures" | "notifications" | "dossiers_open" | "inquiries_open";
  permission?: PermissionKey;
}

const item = (route: RouteKey, icon: NavIcon, group: NavItem["group"], extra: Partial<NavItem> = {}): NavItem => ({
  route,
  labelKey: `app.nav.${icon}`,
  icon,
  group,
  ...extra,
});

// A company (O.38, PARTY in proef.js): Plannen is the work on projects, Mensen who you work with and their dossiers.
// Uitvragen is a tab of the project since U.8, so it is not in the menu of a company.
const projects = item("projects", "projects", "plan", { permission: "project.manage" });
// Het Planbord (J5 2): right after Projecten, for owner and planner.
const planBoard = item("planBoard", "planBoard", "plan", { permission: "planning.board" });
const agenda = item("agenda", "agenda", "plan");
const network = item("network", "network", "people", { permission: "network.view" });
const dossiers = item("dossiers", "dossiers", "people", { permission: "dossier.view", counter: "dossiers_open" });
// Everyone has an own passport for his certificates (E00 1, F1 5); in a company it stands under Voor jou.
const passport = item("passport", "passport", "everyone");
// Berichten for everyone, before Te ondertekenen (J8 2); the number counts conversations with something unread.
// Meldingen is behind the bell in the top bar (O.38), not in the menu.
const inbox = [item("messages", "messages", "everyone", { counter: "messages" }), item("signing", "signing", "everyone", { counter: "signatures" })];
const footer = [item("settings", "settings", "footer")];
// Mijn mensen (O.38, before Crew leveren; COMPONENTS 5.4, H4 10): its own group, for owner and planner of whoever
// turned crew on. It stays once it was on (crewSupplySince); the pages say when it is off. Aanvragen goes into
// Uitvragen with the pages of crew in Deel E; until then it stands here.
const crewGroup = [item("crew", "crew", "mine", { permission: "crew.supply" }), item("crewRequests", "crewRequests", "mine", { permission: "crew.supply" })];

/**
 * Every part of the navigation for this company, in order (the table in COMPONENTS 5.4). A part the role
 * may never see is left out; "own" counts, because someone may lead a project. During the pilot there is
 * no group Modules: there is nothing to buy.
 */
export function buildNavigation(party: ActiveParty): NavItem[] {
  const regroup = (nav: NavItem, group: NavItem["group"]): NavItem => ({ ...nav, group });
  const parts: NavItem[] =
    party.kind === "company"
      ? [item("start", "start", "home"), projects, planBoard, agenda, network, dossiers, passport, ...inbox]
      : [
          // The passport is the start of a sole trader (F1) until his Startpunt is built (Deel D); his work under Werk.
          regroup(passport, "home"),
          item("myInquiries", "inquiries", "work", { counter: "inquiries_open" }),
          item("jobs", "jobs", "work"),
          regroup(agenda, "work"),
          item("clients", "clients", "work"),
          // A sole trader who hires gets the group Inhuren, in the same navigation (COMPONENTS 5.4).
          ...(party.canHostProjects ? [projects, planBoard, network, dossiers].map((nav) => regroup(nav, "hire")) : []),
          item("ownTerms", "terms", "everyone"),
          ...inbox,
        ];
  const crew = party.crewSupplySince ? crewGroup : [];
  // Mijn mensen stands before Voor jou.
  const at = parts.findIndex((nav) => nav.group === "everyone");
  return [...parts.slice(0, at), ...crew, ...parts.slice(at), ...footer].filter(
    (nav) => !nav.permission || hasPermission(party.role, nav.permission, { isProjectLead: true }),
  );
}

/**
 * The pages that exist. A part stands in the rail once its page does (COMPONENTS 5.4); a test keeps
 * every key here equal to a route.
 */
export const builtPages: ReadonlySet<RouteKey> = new Set<RouteKey>([
  "start",
  "settings",
  "passport",
  "projects",
  "network",
  "clients",
  "jobs",
  "signing",
  "myInquiries",
  "ownTerms",
  "dossiers",
  "agenda",
  "notifications",
  "crewRequests",
  "crew",
  "messages",
  "planBoard",
  "reviews",
  "review",
]);

/** What the rail shows: the navigation, without the parts whose page is not built yet. */
export function visibleNavigation(party: ActiveParty, built: ReadonlySet<RouteKey> = builtPages): NavItem[] {
  return buildNavigation(party).filter((nav) => built.has(nav.route));
}

/** Where the app starts for this company: E1 for a company, the passport (F1) for a sole trader, once built. */
export function startOf(party: Pick<ActiveParty, "kind">, built: ReadonlySet<RouteKey> = builtPages): "start" | "passport" {
  return party.kind === "sole_trader" && built.has("passport") ? "passport" : "start";
}
