// /projecten/:id/dagen stays an address, for links that already exist: it opens the tab Project at Dagen en
// shifts (ARCHITECTUUR 3.98).
import { Navigate } from "react-router";
import { href } from "~/core/routing/paths";
import { useProjectOutlet } from "~/modules/projects/pages/ProjectPage";
import { daysAnchor } from "~/modules/projects/pages/ProjectPlanTab";

export default function ProjectDaysRedirect() {
  const { project } = useProjectOutlet();
  return <Navigate replace to={`${href("projectRoles", { id: project.id })}#${daysAnchor}`} />;
}
