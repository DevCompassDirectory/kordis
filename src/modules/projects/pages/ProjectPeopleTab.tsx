// E4.1 Mensen. The list of people comes with step 2.8; until then the tab says who is on the project.
import "~/core/i18n/projects";
import { useText } from "~/core/i18n/useText";
import { EmptyState } from "~/core/ui";

export default function ProjectPeopleTab() {
  const text = useText();
  return (
    <div data-tab="people">
      <EmptyState title={text("project.count.none")} />
    </div>
  );
}
