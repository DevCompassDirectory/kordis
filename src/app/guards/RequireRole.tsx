import type { ReactNode } from "react";
import { hasPermission, type PermissionKey } from "~/core/auth/permissions";
import { useOwnerName } from "~/core/auth/projectLead";
import { Forbidden } from "~/core/patterns/system";
import { href } from "~/core/routing/paths";
import { Skeleton } from "~/core/ui";
import { startOf } from "~/app/navigation";
import { useParty } from "~/app/party";

/** The role within the company allows the page (COMPONENTS 6.5). Otherwise I2, with who can. */
export function RequireRole({ permission, children }: { permission: PermissionKey; children: ReactNode }) {
  const { party } = useParty();
  const allowed = hasPermission(party.role, permission, { isProjectLead: true });
  const ownerName = useOwnerName(allowed ? null : party.orgId);
  if (allowed) return <>{children}</>;
  if (ownerName === null) return <Skeleton shape="text" count={3} />;
  return <Forbidden reason={{ kind: "role", orgName: party.name, ownerName }} startHref={href(startOf(party))} />;
}
