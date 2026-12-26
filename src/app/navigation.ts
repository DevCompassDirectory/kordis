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
  | "settings";

export interface NavItem {
  route: RouteKey;
  labelKey: `app.nav.${NavIcon}`;
  icon: NavIcon;
  group: "work" | "crew" | "modules" | "everyone" | "footer";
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

const projects = item("projects", "projects", "work", { permission: "project.manage" });
// Het Planbord (J5 2): under Werk, right after Projecten, for owner and planner.
const planBoard = item("planBoard", "planBoard", "work", { permission: "planning.board" });
const dossiers = item("dossiers", "dossiers", "work", { permission: "dossier.view", counter: "dossiers_open" });
const network = item("network", "network", "work", { permission: "network.view" });
const agenda = item("agenda", "agenda", "work");
// Everyone has an own passport for his certificates (E00 1, F1 5); in a company it comes after Agenda.
const passport = item("passport", "passport", "work");
// Berichten for everyone, before Te ondertekenen (J8 2); the number counts conversations with something unread.
const everyone = [
  item("messages", "messages", "everyone", { counter: "messages" }),
  item("signing", "signing", "everyone", { counter: "signatures" }),
  item("notifications", "notifications", "everyone", { counter: "notifications" }),
];
const footer = [item("settings", "settings", "footer")];
// Crew leveren (COMPONENTS 5.4, H4 10): its own group under Werk, for owner and planner of whoever turned it on, a
// company or a sole trader who hires. It stays once it was on (crewSupplySince); the pages say when it is off.
const crewGroup = [item("crewRequests", "crewRequests", "crew", { permission: "crew.supply" }), item("crew", "crew", "crew", { permission: "crew.supply" })];

/**
 * Every part of the navigation for this company, in order (the table in COMPONENTS 5.4). A part the role
 * may never see is left out; "own" counts, because someone may lead a project. During the pilot there is
 * no group Modules: there is nothing to buy.
 */
export function buildNavigation(party: ActiveParty): NavItem[] {
  const work: NavItem[] =
    party.kind === "company"
      ? [item("start", "start", "work"), projects, planBoard, item("inquiries", "inquiries", "work", { permission: "inquiry.manage", counter: "inquiries_open" }), dossiers, network, agenda, passport]
      : [
          passport,
          item("jobs", "jobs", "work"),
          // A sole trader who hires gets three parts more, in the same navigation (COMPONENTS 5.4).
          ...(party.canHostProjects ? [projects, planBoard] : []),
          item("myInquiries", "inquiries", "work", { counter: "inquiries_open" }),
          ...(party.canHostProjects ? [dossiers, network] : []),
          item("clients", "clients", "work"),
          agenda,
        ];
  const crew = party.crewSupplySince ? crewGroup : [];
  return [...work, ...crew, ...everyone, ...footer].filter(
    (nav) => !nav.permission || hasPermission(party.role, nav.permission, { isProjectLead: true }),
  );
}

/**
 * The pages that exist. A part stands in the rail once its page does (COMPONENTS 5.4); a test keeps
 * every key here equal to a route.
 */
export const builtPages: ReadonlySet<RouteKey> = new Set<RouteKey>(["start", "settings", "passport", "projects", "network", "clients", "jobs", "signing", "inquiries", "myInquiries", "dossiers", "agenda", "notifications", "crewRequests", "crew", "messages", "planBoard", "reviews", "review"]);

/** What the rail shows: the navigation, without the parts whose page is not built yet. */
export function visibleNavigation(party: ActiveParty, built: ReadonlySet<RouteKey> = builtPages): NavItem[] {
  return buildNavigation(party).filter((nav) => built.has(nav.route));
}

/** Where the app starts for this company: E1 for a company, the passport (F1) for a sole trader, once built. */
export function startOf(party: Pick<ActiveParty, "kind">, built: ReadonlySet<RouteKey> = builtPages): "start" | "passport" {
  return party.kind === "sole_trader" && built.has("passport") ? "passport" : "start";
}
