// A layout route for the pages of Crew leveren (J11 to J14, ARCHITECTUUR 3.89): they exist once Crew leveren was
// turned on (organizations.crew_supply_since, H4 10). Turned off again, they stay readable and say so at the top.
// Never on: to Modules en abonnement (H4), where the owner turns it on. Only owner and planner (crew.supply, E00 1);
// the others see I2. A module cannot reach the guards in app/, so the route wraps them.
import { Navigate, Outlet } from "react-router";
import { href } from "~/core/routing/paths";
import { RequireRole } from "~/app/guards/RequireRole";
import { useParty } from "~/app/party";

export default function RequireCrewSupply() {
  const { party } = useParty();
  if (!party.crewSupplySince) return <Navigate to={href("settingsModules")} replace />;
  return (
    <RequireRole permission="crew.supply">
      <Outlet />
    </RequireRole>
  );
}
