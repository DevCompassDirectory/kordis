// The tabs of Netwerk (E10 10): Netwerk, Eigen personeel and Afspraken met crew-leveranciers (J10, P.12), for owner
// and planner. A project lead sees no tabs. J10 lives in the crew module; this links to it by its address only.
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
        ...(hasPermission(role, "crew_agreement.manage") ? [{ key: "suppliers", label: text("network.tab.suppliers"), href: href("networkSuppliers") }] : []),
      ]}
    />
  );
}
