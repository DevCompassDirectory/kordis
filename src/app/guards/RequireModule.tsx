import type { ReactNode } from "react";
import { Forbidden } from "~/core/patterns/system";
import { href } from "~/core/routing/paths";
import { startOf } from "~/app/navigation";
import { useParty } from "~/app/party";

/**
 * The module is on for this company (COMPONENTS 6.5). Otherwise I2 with the reason and the way to
 * Modules en abonnement (I02, ARCHITECTUUR 3.40).
 */
export function RequireModule({ module, moduleName, children }: { module: string; moduleName: string; children: ReactNode }) {
  const { party } = useParty();
  if (party.entitlements.includes(module)) return <>{children}</>;
  return <Forbidden reason={{ kind: "module", moduleName, modulesHref: href("settingsModules") }} startHref={href(startOf(party))} />;
}
