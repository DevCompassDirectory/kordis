// The line under the name of a project (E4 3), on every tab: facts only.
import "~/core/i18n/projects";
import { shortPeriod } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { useProjectPlace } from "~/modules/projects/components/ProjectRow";
import type { Project } from "~/modules/projects/projects";

/** The line under the name of the project: the period, the place and the reference. */
export function useProjectFacts() {
  const text = useText();
  const place = useProjectPlace();
  return (project: Project | null) =>
    project
      ? [
          project.startsOn === project.endsOn
            ? shortPeriod(project.startsOn, project.endsOn).to
            : text("common.periodShort", shortPeriod(project.startsOn, project.endsOn)),
          place(project),
          project.reference,
        ]
          .filter(Boolean)
          .join(" · ")
      : undefined;
}
