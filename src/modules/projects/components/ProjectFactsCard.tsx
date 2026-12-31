// Project, the first card next to Opzet (O.47a, DESIGN 11.4): when, where, for whom and the stand, with Wijzigen. On a phone
// it stands under the days.
import "~/core/i18n/projects";
import type { ReactNode } from "react";
import { shortPeriod } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { ProjectStand } from "~/core/patterns";
import { href } from "~/core/routing/paths";
import { Button, Card } from "~/core/ui";
import { canConfirmClient, ClientConfirmedButton } from "~/modules/projects/components/ClientConfirmedButton";
import { countryKey, isWorkCountry, type Project } from "~/modules/projects/projects";

export function ProjectFactsCard({ project }: { project: Project }) {
  const text = useText();
  const period = shortPeriod(project.startsOn, project.endsOn);
  const rows: Array<[string, ReactNode]> = [
    [text("project.period"), project.startsOn === project.endsOn ? period.to : text("common.periodShort", period)],
    [text("project.facts.where"), [project.locationName, project.city].filter(Boolean).join(", ")],
    [text("project.country"), isWorkCountry(project.countryCode) ? text(countryKey(project.countryCode)) : project.countryCode],
    [text("project.endClient"), project.clientName],
    [text("project.reference"), project.reference],
    [text("project.stand"), project.archivedAt ? null : <ProjectStand {...project} tip />],
  ];
  return (
    <Card
      title={text("project.facts.title")}
      as="h2"
      region
      action={
        project.archivedAt ? undefined : (
          <Button size="sm" href={href("projectEdit", { id: project.id })}>
            {text("common.edit")}
          </Button>
        )
      }
    >
      <dl className="m-0 grid grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-x-3 gap-y-1.5 text-[13.5px] leading-[21px]">
        {rows
          .filter(([, value]) => value)
          .map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="text-text-secondary">{label}</dt>
              <dd className="m-0 min-w-0 [overflow-wrap:anywhere]">{value}</dd>
            </div>
          ))}
      </dl>
      {canConfirmClient(project) && (
        <div className="mt-4">
          <ClientConfirmedButton project={project} />
        </div>
      )}
    </Card>
  );
}
