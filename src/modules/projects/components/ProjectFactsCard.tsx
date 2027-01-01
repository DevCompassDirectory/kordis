// Project, the first card next to Opzet (O.47a, DESIGN 11.4): when, where, for whom and the stand, with Verplaatsen and Wijzigen. On a phone
// it stands under the days.
import "~/core/i18n/projects";
import { type ReactNode, useState } from "react";
import { shortPeriod } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { ProjectStand } from "~/core/patterns";
import { href } from "~/core/routing/paths";
import { Button, Card } from "~/core/ui";
import { canConfirmClient, ClientConfirmedButton } from "~/modules/projects/components/ClientConfirmedButton";
import { MoveProjectDialog } from "~/modules/projects/components/change/MoveDialogs";
import type { Planning } from "~/modules/projects/planning";
import { countryKey, isWorkCountry, type Project } from "~/modules/projects/projects";

export function ProjectFactsCard({ project, plan }: { project: Project; /** Without it, or when it cannot change, there is no Verplaatsen. */ plan?: Planning | null }) {
  const text = useText();
  const [moving, setMoving] = useState(false);
  const period = shortPeriod(project.startsOn, project.endsOn);
  const rows: Array<[string, ReactNode]> = [
    [text("project.period"), project.startsOn === project.endsOn ? period.to : text("common.periodShort", period)],
    [text("project.facts.where"), [project.locationName, project.city].filter(Boolean).join(", ")],
    // Parkeren stands in Praktisch in the chat too (O.55). Empty: not shown.
    [text("project.parking"), project.contact?.parking],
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
          <div className="flex gap-2">
            {plan?.open && (
              <Button size="sm" onClick={() => setMoving(true)}>
                {text("project.move")}
              </Button>
            )}
            <Button size="sm" href={href("projectEdit", { id: project.id })}>
              {text("common.edit")}
            </Button>
          </div>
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
      {moving && plan && <MoveProjectDialog plan={plan} onClose={() => setMoving(false)} />}
      {canConfirmClient(project) && (
        <div className="mt-4">
          <ClientConfirmedButton project={project} />
        </div>
      )}
    </Card>
  );
}
