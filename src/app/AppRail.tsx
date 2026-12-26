import { useQuery } from "@tanstack/react-query";
import { ShieldCheck } from "lucide-react";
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
  collapsed: boolean;
  onToggle: () => void;
  /** Counts per counter, once there are any (G2, G3). */
  counts?: Partial<Record<NonNullable<NavItem["counter"]>, number>>;
  /** For the catalog: show every part, built or not. */
  items?: NavItem[];
}

/** Whether a page belongs to this part of the menu: the part itself, or a page below it. */
export function isActive(path: string, pathname: string): boolean {
  return pathname === path || pathname.startsWith(`${path}/`);
}

/** The rail with the data of the company you work for (COMPONENTS 5.1: the version that reads data). */
export function AppRail({ party, parties, onSwitch, collapsed, onToggle, counts = {}, items }: AppRailProps) {
  const text = useText();
  const { pathname } = useLocation();
  const nav = items ?? visibleNavigation(party);
  const toSwitcher = (p: ActiveParty): SwitcherParty => ({
    orgId: p.orgId,
    name: p.name,
    // Your own business as a sole trader has no role in words, and never the word organisatie.
    roleLabel: p.kind === "company" && p.role in roleKeys ? text(roleKeys[p.role as keyof typeof roleKeys]) : undefined,
  });
  const railItem = (nav: NavItem): RailItemProps => {
    const path = paths[nav.route].path;
    return {
      label: text(nav.labelKey),
      icon: navIcons[nav.icon],
      href: path,
      active: isActive(path, pathname),
      count: nav.counter ? counts[nav.counter] : undefined,
      // Berichten counts conversations, not messages: the screen reader hears it (messages.count_*).
      countLabel: nav.counter === "messages" && counts.messages ? text("messages.count", { count: counts.messages }) : undefined,
    };
  };
  // The way into our own admin, only for the admin of Kordis (ARCHITECTUUR 3.49). For anyone else the
  // step is none, and nothing shows: /beheer stays an address that does not exist.
  const admin = useQuery({ queryKey: ["adminStep"], queryFn: () => fetchAdminStep().catch(() => "none" as const), retry: false, staleTime: 300_000 });
  const adminItem: RailItemProps[] =
    admin.data && admin.data !== "none" && !items
      ? [{ label: text("app.nav.admin"), icon: <ShieldCheck />, href: href("admin"), active: false }]
      : [];
  const work = nav.filter((n) => n.group === "work").map(railItem);
  const crew = nav.filter((n) => n.group === "crew").map(railItem);
  const everyone = nav.filter((n) => n.group === "everyone").map(railItem);
  return (
    <Rail
      home={href(startOf(party))}
      collapsed={collapsed}
      onToggle={onToggle}
      switcher={
        // The bell stands in the top bar since D.5 (DESIGN 5.4).
        <PartySwitcher
          parties={parties.map(toSwitcher)}
          active={toSwitcher(party)}
          onSwitch={(p) => onSwitch(p.orgId)}
          collapsed={collapsed}
        />
      }
      groups={[
        ...(work.length ? [{ key: "work", label: text("app.nav.group.work"), items: work }] : []),
        ...(crew.length ? [{ key: "crew", label: text("app.nav.group.crew"), items: crew }] : []),
        ...(everyone.length ? [{ key: "everyone", items: everyone }] : []),
      ]}
      footer={[...adminItem, ...nav.filter((n) => n.group === "footer").map(railItem)]}
    />
  );
}
