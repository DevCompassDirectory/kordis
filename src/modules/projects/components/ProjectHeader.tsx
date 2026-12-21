// The head of a project (E4 3): name, period, place and country, reference and end client, the lead, and
// the count in words. It counts, it never judges (E4 8).
import "~/core/i18n/projects";
import { formatDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { useProjectPlace } from "~/modules/projects/components/ProjectRow";
import { leadName, type Project, projectCount } from "~/modules/projects/projects";

export function ProjectHeader({ project }: { project: Project }) {
  const text = useText();
  const place = useProjectPlace()(project);
  const count = projectCount(project);
  const facts = [
    text("common.period", { from: formatDay(project.startsOn), to: formatDay(project.endsOn) }),
    place,
    project.reference,
    project.clientName,
    project.leads.length > 0 ? text("projects.row.lead", { name: project.leads.map(leadName).join(", ") }) : null,
  ].filter(Boolean);
  return (
    <div data-project-header="" className="flex flex-col gap-1">
      <p className="m-0 text-[14px] leading-5 text-text-secondary">{facts.join(" · ")}</p>
      <p data-project-count="" className="m-0 text-[14px] leading-5 font-medium">
        {count.total > 0 ? text("project.count", { complete: count.complete, total: count.total }) : text("project.count.none")}
      </p>
    </div>
  );
}
