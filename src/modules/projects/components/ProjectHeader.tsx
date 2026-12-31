// The head of a project (E4 3): facts only. Period, place and country and reference stand under the name on every tab
// (useProjectFacts, O.40). ProjectHeader has the rest for Opzet on a small screen: the end client, the lead, and the
// projectleider op locatie (ARCHITECTUUR 3.98).
import "~/core/i18n/projects";
import { shortPeriod } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { canConfirmClient, ClientConfirmedButton } from "~/modules/projects/components/ClientConfirmedButton";
import { useProjectPlace } from "~/modules/projects/components/ProjectRow";
import { contactLine, leadName, type Project } from "~/modules/projects/projects";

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

export function ProjectHeader({ project }: { project: Project }) {
  const text = useText();
  const facts = [
    project.clientName,
    project.leads.length > 0
      ? text("projects.row.lead", {
          name: project.leads.map(leadName).join(", "),
        })
      : null,
  ].filter(Boolean);
  const contact = project.contact;
  const option = canConfirmClient(project);
  if (facts.length === 0 && !contact && !option) return null;
  return (
    <div data-project-header="" className="flex flex-col gap-1">
      {facts.length > 0 && <p className="m-0 text-[14px] leading-5 text-text-secondary">{facts.join(" · ")}</p>}
      {contact && (
        <p data-project-contact="" className="m-0 text-[14px] leading-5 text-text-secondary">
          {text("project.head.contact", { contact: contactLine(contact) })}
        </p>
      )}
      {option && (
        <div className="mt-2 sm:max-w-xs">
          <ClientConfirmedButton project={project} />
        </div>
      )}
    </div>
  );
}
