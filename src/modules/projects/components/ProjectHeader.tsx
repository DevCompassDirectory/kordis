// The head of a project (E4 3): facts only. Period, place and country, reference and end client, the lead, and
// the projectleider op locatie (ARCHITECTUUR 3.98). The counts stand in the tiles of the steps (3.101).
import "~/core/i18n/projects";
import { formatDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { useProjectPlace } from "~/modules/projects/components/ProjectRow";
import {
  contactLine,
  leadName,
  type Project,
} from "~/modules/projects/projects";

export function ProjectHeader({ project }: { project: Project }) {
  const text = useText();
  const place = useProjectPlace()(project);
  const facts = [
    text("common.period", {
      from: formatDay(project.startsOn),
      to: formatDay(project.endsOn),
    }),
    place,
    project.reference,
    project.clientName,
    project.leads.length > 0
      ? text("projects.row.lead", {
          name: project.leads.map(leadName).join(", "),
        })
      : null,
  ].filter(Boolean);
  const contact = project.contact;
  return (
    <div data-project-header="" className="flex flex-col gap-1">
      <p className="m-0 text-[14px] leading-5 text-text-secondary">
        {facts.join(" · ")}
      </p>
      {contact && (
        <p
          data-project-contact=""
          className="m-0 text-[14px] leading-5 text-text-secondary"
        >
          {text("project.head.contact", { contact: contactLine(contact) })}
        </p>
      )}
    </div>
  );
}
