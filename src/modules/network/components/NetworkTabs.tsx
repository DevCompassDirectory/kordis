// The tabs of Netwerk (E10 10): Netwerk and Eigen personeel, for owner and planner. A project lead sees no tabs.
// Afspraken met crew-leveranciers comes with its step (P.12).
import { useActiveParty } from "~/core/auth/activeParty";
import { hasPermission } from "~/core/auth/permissions";
import "~/core/i18n/network";
import { useText } from "~/core/i18n/useText";
import { PageTabs } from "~/core/layout";
import { href } from "~/core/routing/paths";

export function NetworkTabs() {
  const text = useText();
  const party = useActiveParty();
  const role = party.status === "ready" ? party.party.role : null;
  if (!role || !hasPermission(role, "staff.view")) return null;
  return (
    <PageTabs
      label={text("network.tabs.label")}
      tabs={[
        { key: "network", label: text("network.tab.network"), href: href("network") },
        { key: "staff", label: text("network.tab.staff"), href: href("networkStaff") },
      ]}
    />
  );
}
