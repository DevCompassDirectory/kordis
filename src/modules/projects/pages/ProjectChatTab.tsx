// J4 Chat (step P.14): the chat of the project as a quiet tab beside the steps, for owner, planner and project lead.
// It is the same chat as in Berichten (J8). Nothing of it reaches a dossier, the history or an export. It is one card
// over the width of the page, as the tabs beside it.
import { useProjectOutlet } from "~/modules/projects/pages/ProjectPage";
import { ProjectChat } from "~/modules/messages";

export default function ProjectChatTab() {
  const { project } = useProjectOutlet();
  return (
    <div data-project-chat="">
      <ProjectChat projectId={project.id} />
    </div>
  );
}
