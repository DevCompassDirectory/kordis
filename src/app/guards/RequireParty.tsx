import type { ReactNode } from "react";
import { Navigate } from "react-router";
import type { OrgKind } from "~/core/status/enums";
import { href } from "~/core/routing/paths";
import { startOf } from "~/app/navigation";
import { useParty } from "~/app/party";

/** The company you work for fits the page (COMPONENTS 6.5). Otherwise: to your own start. */
export function RequireParty({ kinds, hiring = false, children }: { kinds: OrgKind[]; hiring?: boolean; children: ReactNode }) {
  const { party } = useParty();
  const fits = kinds.includes(party.kind) && (!hiring || party.canHostProjects);
  if (!fits) return <Navigate to={href(startOf(party))} replace />;
  return <>{children}</>;
}
