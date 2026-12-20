// A layout route for the pages only the owner may change (H2, ARCHITECTUUR 3.43): the others see I2.
// A module cannot reach the guards in app/, so the route wraps them.
import { Outlet } from "react-router";
import { RequireRole } from "~/app/guards/RequireRole";

export default function OwnerLayout() {
  return (
    <RequireRole permission="org.edit">
      <Outlet />
    </RequireRole>
  );
}
