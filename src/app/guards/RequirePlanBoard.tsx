// A layout route for Het Planbord (J5 5): only owner and planner (planning.board, E00 1). A project lead or an
// employee gets I2. A module cannot reach the guards in app/, so the route wraps them.
import { Outlet } from "react-router";
import { RequireRole } from "~/app/guards/RequireRole";

export default function RequirePlanBoard() {
  return (
    <RequireRole permission="planning.board">
      <Outlet />
    </RequireRole>
  );
}
