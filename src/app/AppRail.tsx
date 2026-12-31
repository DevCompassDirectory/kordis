import { useQuery } from "@tanstack/react-query";
import { ListTree, ShieldCheck } from "lucide-react";
import { useLocation } from "react-router";
import { fetchAdminStep } from "~/core/auth/admin";
import "~/core/i18n/messages";
import type { ActiveParty } from "~/core/auth/activeParty";
import { useText } from "~/core/i18n/useText";
import { PartySwitcher, Rail, type RailItemProps, type SwitcherParty } from "~/core/layout";
import { href, paths } from "~/core/routing/paths";
import { type NavItem, startOf, visibleNavigation } from "~/app/navigation";
import { navIcons } from "~/app/navIcons";

const roleKeys = {
  owner: "common.role.owner",
  planner: "common.role.planner",
  project_lead: "common.role.project_lead",
  employee: "common.role.employee",
  crew: "common.role.crew",
} as const;

export interface AppRailProps {
  party: ActiveParty;
  parties: ActiveParty[];
  onSwitch: (orgId: string) => void;
  /** Counts per counter, once there are any (G2, G3). */
  counts?: Partial<Record<NonNullable<NavItem["counter"]>, number>>;
  /** For the catalog: show every part, built or not. */
  items?: NavItem[];
  /** For the catalog. In the app the shell keeps it. */
  collapsed?: boolean;
}

/** Whether a page belongs to this part of the menu: the part itself, or a page below it. */
export function isActive(path: string, pathname: string): boolean {
  return pathname === path || pathname.startsWith(`${path}/`);
}

/** The part of the menu a page belongs to: the longest that matches, so Voorwaarden does not light up Paspoort. */
export function activePath(paths: string[], pathname: string): string | undefined {
  return paths.filter((path) => isActive(path, pathname)).sort((a, b) => b.length - a.length)[0];
}

/** The rail with the data of the company you work for (COMPONENTS 5.1: the version that reads data). */
export function AppRail({ party, parties, onSwitch, counts = {}, items, collapsed }: AppRailProps) {
  const text = useText();
  const { pathname } = useLocation();
  const nav = items ?? visibleNavigation(party);
  const toSwitcher = (p: ActiveParty): SwitcherParty => ({
    orgId: p.orgId,
    name: p.name,
    // What you are there (O.38): your role in a company; for your own business Zzp'er, or Zzp'er met mensen once
    // crew is on. Never the word organisatie.
    roleLabel:
      p.kind === "company"
        ? p.role in roleKeys
          ? text(roleKeys[p.role as keyof typeof roleKeys])
          : undefined
        : text(p.crewSupplySince ? "app.nav.kind.supplier" : "app.nav.kind.soleTrader"),
  });
  const current = activePath(
    nav.map((n) => paths[n.route].path),
    pathname,
  );
  const railItem = (nav: NavItem): RailItemProps => {
    const path = paths[nav.route].path;
    return {
      label: text(nav.labelKey),
      icon: navIcons[nav.icon],
      href: path,
      active: path === current,
      count: nav.counter ? counts[nav.counter] : undefined,
      // Berichten counts conversations, not messages: the screen reader hears it (messages.count_*).
      countLabel: nav.counter === "messages" && counts.messages ? text("messages.count", { count: counts.messages }) : undefined,
    };
  };
  // The way into our own admin, only for the admin of Kordis (ARCHITECTUUR 3.49). For anyone else the
  // step is none, and nothing shows: /beheer stays an address that does not exist.
  const admin = useQuery({ queryKey: ["adminStep"], queryFn: () => fetchAdminStep().catch(() => "none" as const), retry: false, staleTime: 300_000 });
  const isAdmin = Boolean(admin.data) && admin.data !== "none" && !items;
  const footer: RailItemProps[] = isAdmin ? [{ label: text("app.nav.admin"), icon: <ShieldCheck />, href: href("admin"), active: false }] : [];
  // For now, while we build (Pascal, 31-12): the list of all pages, which exists only in npm run dev.
  if (isAdmin && import.meta.env.DEV) footer.unshift({ label: text("app.nav.pages"), icon: <ListTree />, href: "/_dev/paginas", active: false });
  // The groups in the order of the rail (COMPONENTS 5.4); a group without a part does not show.
  const order = [
    { key: "home" },
    { key: "plan", label: "app.nav.group.plan" },
    { key: "people", label: "app.nav.group.people" },
    { key: "work", label: "app.nav.group.work" },
    { key: "hire", label: "app.nav.group.hire" },
    { key: "mine", label: "app.nav.group.mine" },
    { key: "everyone", label: "app.nav.group.you" },
  ] as const;
  const groups = order
    .map((g) => ({ key: g.key, label: "label" in g ? text(g.label) : undefined, items: nav.filter((n) => n.group === g.key).map(railItem) }))
    .filter((g) => g.items.length > 0);
  return (
    <Rail
      home={href(startOf(party))}
      collapsed={collapsed}
      switcher={<PartySwitcher parties={parties.map(toSwitcher)} active={toSwitcher(party)} onSwitch={(p) => onSwitch(p.orgId)} collapsed={collapsed} />}
      groups={groups}
      // At the bottom only Beheer, for the admin of Kordis (Help joins once its page is built).
      footer={footer}
    />
  );
}
