// /projecten/:id opens on Mensen; a new project without people opens on Rollen, with the first step (E4 5).
import { Navigate } from "react-router";
import { href } from "~/core/routing/paths";
import { useProjectOutlet } from "~/modules/projects/pages/ProjectPage";

export default function ProjectIndex() {
  const { project } = useProjectOutlet();
  return <Navigate replace to={href(project.people.length === 0 ? "projectRoles" : "projectPeople", { id: project.id })} />;
}
