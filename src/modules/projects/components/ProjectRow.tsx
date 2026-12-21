// A project in the list (E2 3): name and reference, period and place, the count, what waits, the lead.
// A count is a count: no colour per project (E2 8).
import "~/core/i18n/projects";
import { formatDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { ListRow } from "~/core/ui";
import { countryKey, isWorkCountry, leadName, type Project, projectCount } from "~/modules/projects/projects";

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
  const count = projectCount(project);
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
        count.total > 0 ? text("projects.row.people", { count: count.total, complete: count.complete }) : text("project.count.none"),
        count.waiting > 0 ? text("projects.row.waiting", { count: count.waiting }) : "",
        project.leads.length > 0 ? text("projects.row.lead", { name: project.leads.map(leadName).join(", ") }) : "",
      ]}
    />
  );
}
