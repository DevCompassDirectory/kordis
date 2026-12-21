// A layout route for the pages of a sole trader only, such as the intake (F2, ARCHITECTUUR 3.59): the
// others go to their own start. A module cannot reach the guards in app/, so the route wraps them.
import { Outlet } from "react-router";
import { RequireParty } from "~/app/guards/RequireParty";

export default function SoleTraderLayout() {
  return (
    <RequireParty kinds={["sole_trader"]}>
      <Outlet />
    </RequireParty>
  );
}
