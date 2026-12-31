// The line under the name of a project (E4 3), on every tab: facts only.
import "~/core/i18n/projects";
import { shortPeriod } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { useProjectPlace } from "~/modules/projects/components/ProjectRow";
import type { Project } from "~/modules/projects/projects";

/** The period of a project, short: za 16 jan 2027, or vr 15 tot zo 17 jan 2027. */
export function useProjectPeriod() {
  const text = useText();
  return (project: Pick<Project, "startsOn" | "endsOn">) =>
    project.startsOn === project.endsOn
      ? shortPeriod(project.startsOn, project.endsOn).to
      : text("common.periodShort", shortPeriod(project.startsOn, project.endsOn));
}

/** The line under the name of the project: the period, the place and the reference. */
export function useProjectFacts() {
  const period = useProjectPeriod();
  const place = useProjectPlace();
  return (project: Project | null) => (project ? [period(project), place(project), project.reference].filter(Boolean).join(" · ") : undefined);
}
