// /projecten/:id opens where the work is (E4 5, ARCHITECTUUR 3.101, 3.134): Opzet while there is nothing to hire
// for, Uitvragen while nobody stands on a place, then the step where something waits on you, and otherwise Inplannen.
import { Navigate } from "react-router";
import { useActiveParty } from "~/core/auth/activeParty";
import { href } from "~/core/routing/paths";
import { useProjectOutlet } from "~/modules/projects/pages/ProjectPage";
import { planningTotals } from "~/modules/projects/planning";
import { openingStep, stepFigures } from "~/modules/projects/projectSteps";
import { usePlanning } from "~/modules/projects/usePlanning";
import { useProjectRoles } from "~/modules/projects/useRoles";

const stepRoute = {
  setup: "projectRoles",
  ask: "projectAsk",
  team: "projectTeam",
  dossiers: "projectDossiers",
} as const;

export default function ProjectIndex() {
  const { project } = useProjectOutlet();
  const party = useActiveParty();
  const planning = usePlanning(project.id);
  const roles = useProjectRoles(
    project.id,
    party.status === "ready" ? party.party.orgId : null,
  );
  // Until both are read the head and the tiles are already there; a failed read opens Inhuur, which says why.
  if (planning.isPending || roles.isPending) return null;
  const step =
    planning.data && roles.data
      ? openingStep({
          roles: roles.data.length,
          shifts: planningTotals(planning.data).shifts,
          taken: (() => {
            const c = planningTotals(planning.data).count;
            return c.filled + c.asked;
          })(),
          figures: stepFigures(project.people),
        })
      : "team";
  return <Navigate replace to={href(stepRoute[step], { id: project.id })} />;
}
