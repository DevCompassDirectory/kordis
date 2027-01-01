// J4 Chat (P.14, O.55): the chat of the project as a tab beside the steps, for owner, planner and project lead, with
// Praktisch and who reads along beside it. It is the same chat as in Berichten (J8). Nothing of it reaches a dossier,
// the history or an export.
import { ProjectChat } from "~/modules/messages";
import { hasPractical, ProjectPractical } from "~/modules/projects/components/ProjectPractical";
import { useProjectOutlet } from "~/modules/projects/pages/ProjectPage";
import { usePlanning } from "~/modules/projects/usePlanning";

export default function ProjectChatTab() {
  const { project } = useProjectOutlet();
  const plan = usePlanning(project.id);
  return (
    <div data-project-chat="">
      <ProjectChat projectId={project.id} practical={
          hasPractical(project, plan.data?.shifts) ? <ProjectPractical project={project} shifts={plan.data?.shifts} /> : undefined
        } />
    </div>
  );
}
