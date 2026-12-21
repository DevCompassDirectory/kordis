// E4.6 Rollen. The roles come with step 2.3; until then the tab gives the first step (E4 5).
import "~/core/i18n/projects";
import { useText } from "~/core/i18n/useText";
import { EmptyState } from "~/core/ui";

export default function ProjectRolesTab() {
  const text = useText();
  return (
    <div data-tab="roles">
      <EmptyState title={text("project.tab.roles")} body={text("project.new.empty")} />
    </div>
  );
}
