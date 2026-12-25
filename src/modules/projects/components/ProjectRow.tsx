// A project in the list (E2 3): name and reference, period and place, the count, what waits, the lead.
// A count is a count: no colour per project (E2 8).
import "~/core/i18n/projects";
import { formatDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { ListRow } from "~/core/ui";
import { countryKey, isWorkCountry, leadName, type Project } from "~/modules/projects/projects";
import { stepFigures } from "~/modules/projects/projectSteps";

export function useProjectPlace() {
  const text = useText();
  return (project: Pick<Project, "locationName" | "city" | "countryCode">) =>
    [
      project.locationName,
      project.city,
      project.countryCode !== "NL" ? (isWorkCountry(project.countryCode) ? text(countryKey(project.countryCode)) : project.countryCode) : null,
    ]
      .filter(Boolean)
      .join(", ");
}

export function ProjectRow({ project }: { project: Project }) {
  const text = useText();
  const place = useProjectPlace()(project);
  const figures = stepFigures(project.people);
  const waiting = figures.teamWaiting + figures.dossiersWaiting;
  const places = project.places;
  const period = text("common.period", { from: formatDay(project.startsOn), to: formatDay(project.endsOn) });
  return (
    <ListRow
      href={href("project", { id: project.id })}
      stackOnPhone
      primary={
        <span data-project={project.id}>
          {project.name}
          {project.reference && <span className="ml-2 font-normal text-text-muted">{project.reference}</span>}
        </span>
      }
      secondary={[
        place ? `${period} · ${place}` : period,
        // Places when the project has shifts, otherwise who was hired; then the dossiers (E2 3, ARCHITECTUUR 3.101).
        places && places.total > 0
          ? text("projects.row.slots", { filled: places.filled, total: places.total })
          : figures.hired > 0
            ? text("projects.row.hired", { count: figures.hired })
            : "",
        figures.dossiers.total > 0 ? text("projects.row.dossiers", { complete: figures.dossiers.complete, total: figures.dossiers.total }) : "",
        waiting > 0 ? text("projects.row.waiting", { count: waiting }) : "",
        project.leads.length > 0 ? text("projects.row.lead", { name: project.leads.map(leadName).join(", ") }) : "",
      ]}
    />
  );
}
