// The line at the top of a page of Crew leveren (J11 to J14, H4 10): Crew leveren is off, or the subscription stopped.
// What there was stays readable; nothing new can be made. The owner gets the way to Modules en abonnement.
import { Link } from "react-router";
import "~/core/i18n/crewSupply";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { InlineNotice } from "~/core/ui";

export interface SupplyNoticeProps {
  /** Crew leveren aan (organizations.can_supply_crew). */
  supplies: boolean;
  /** crew_supply_open: on, and the subscription runs. */
  open: boolean;
  owner: boolean;
  off: TextKey;
  closed: TextKey;
}

export function SupplyNotice({ supplies, open, owner, off, closed }: SupplyNoticeProps) {
  const text = useText();
  if (supplies && open) return null;
  const link = <Link to={href("settingsModules")}>{text("common.error.cannotHire.link")}</Link>;
  return (
    <div data-supply-notice={supplies ? "closed" : "off"}>
      <InlineNotice title={text(supplies ? closed : off)} action={!supplies ? (owner ? link : undefined) : link} />
    </div>
  );
}
