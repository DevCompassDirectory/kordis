// The old addresses of the project stay, because mails were sent with them (CLAUDE.md, E4 6, ARCHITECTUUR 3.101).
// /mensen opens Dossiers; /documenten, /buitenland and /keten open Dossiers at their part; /dagen opens Opzet at
// Dagen en shifts. /inhuren (E6, gone since O.53a) opens Uitvragen; its query (?concept=, ?verbinding=, ?opnieuw=)
// means nothing there, so it is dropped.
import { Navigate, useLocation } from "react-router";
import { href } from "~/core/routing/paths";
import { useProjectOutlet } from "~/modules/projects/pages/ProjectPage";
import { dossierSections } from "~/modules/projects/projectSteps";
import { daysAnchor } from "~/modules/projects/pages/ProjectPlanTab";

export default function ProjectRedirect() {
  const { project } = useProjectOutlet();
  const { pathname, search } = useLocation();
  const segment = pathname.split("/")[3] ?? "";
  const id = project.id;
  if (segment === "inhuren") return <Navigate replace to={href("projectAsk", { id })} />;
  if (segment === "dagen")
    return (
      <Navigate replace to={`${href("projectRoles", { id })}#${daysAnchor}`} />
    );
  const section = (dossierSections as readonly string[]).includes(segment)
    ? `#${segment}`
    : "";
  return (
    <Navigate
      replace
      to={`${href("projectDossiers", { id })}${search}${section}`}
    />
  );
}
