// A project in the list (E2 3), as an accordion item (ARCHITECTUUR 3.102). Closed: the name and reference,
// the period and place, and what waits on you. Open: the places, the dossiers, the lead, and Project openen.
// A count is a count: no colour per project (E2 8).
import "~/core/i18n/projects";
import { formatDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { FillTrack, ProjectStand } from "~/core/patterns";
import { href } from "~/core/routing/paths";
import {
  AccordionCount,
  AccordionItem,
  Button,
  DefinitionRow,
} from "~/core/ui";
import {
  countryKey,
  isWorkCountry,
  leadName,
  type Project,
} from "~/modules/projects/projects";
import { stepFigures } from "~/modules/projects/projectSteps";

export function useProjectPlace() {
  const text = useText();
  return (project: Pick<Project, "locationName" | "city" | "countryCode">) =>
    [
      project.locationName,
      project.city,
      project.countryCode !== "NL"
        ? isWorkCountry(project.countryCode)
          ? text(countryKey(project.countryCode))
          : project.countryCode
        : null,
    ]
      .filter(Boolean)
      .join(", ");
}

/** Up to two letters from the name, for the tile. */
export function initials(name: string): string {
  const words = name.split(/[\s,]+/).filter(Boolean);
  return ((words[0]?.[0] ?? "") + (words[1]?.[0] ?? "")).toUpperCase();
}

export function ProjectRow({ project }: { project: Project }) {
  const text = useText();
  const place = useProjectPlace()(project);
  const figures = stepFigures(project.people);
  const waiting = figures.teamWaiting + figures.dossiersWaiting;
  const places = project.places;
  const period = text("common.period", {
    from: formatDay(project.startsOn),
    to: formatDay(project.endsOn),
  });
  const waitingText =
    waiting > 0 ? text("projects.row.waiting", { count: waiting }) : null;
  // Places when the project has shifts, otherwise who was hired (E2 3, ARCHITECTUUR 3.101).
  const placesText =
    places && places.total > 0
      ? text("projects.row.slots", {
          filled: places.filled,
          total: places.total,
        })
      : figures.hired > 0
        ? text("projects.row.hired", { count: figures.hired })
        : text("projects.row.places.none");
  return (
    <AccordionItem
      title={
        <span
          data-project={project.id}
          className="flex min-w-0 items-center gap-2.5"
        >
          {/* The coloured tile with the letters of the name, as in the list of DESIGN 11.3. It says nothing. */}
          <span
            aria-hidden="true"
            className="grid size-7 flex-none place-items-center rounded-lg bg-interactive text-[11px] font-bold text-on-interactive"
          >
            {initials(project.name)}
          </span>
          <span className="min-w-0 truncate">
            {project.name}
            {project.reference && (
              <span className="ml-2 font-normal text-text-muted">
                {project.reference}
              </span>
            )}
          </span>
        </span>
      }
      meta={place ? `${period} · ${place}` : period}
      aside={
        <span className="flex flex-wrap items-center justify-end gap-2">
          {!project.archivedAt && <ProjectStand {...project} />}
          {waitingText && <AccordionCount>{waitingText}</AccordionCount>}
        </span>
      }
    >
      <dl className="m-0">
        <DefinitionRow label={text("projects.row.label.places")}>
          {placesText}
          {places && places.total > 0 && (
            <span className="mt-1.5 block max-w-52">
              <FillTrack firm={places.firm} tentative={places.filled - places.firm} total={places.total} />
            </span>
          )}
        </DefinitionRow>
        <DefinitionRow label={text("projects.row.label.dossiers")}>
          {figures.dossiers.total > 0
            ? text("projects.row.dossiers", {
                complete: figures.dossiers.complete,
                total: figures.dossiers.total,
              })
            : text("projects.row.dossiers.none")}
        </DefinitionRow>
        {waitingText && (
          <DefinitionRow label={text("projects.row.label.waiting")}>
            {waitingText}
          </DefinitionRow>
        )}
        {project.leads.length > 0 && (
          <DefinitionRow label={text("projects.row.label.lead")}>
            {project.leads.map(leadName).join(", ")}
          </DefinitionRow>
        )}
      </dl>
      <div className="pt-3">
        <Button href={href("project", { id: project.id })}>
          {text("projects.row.open")}
        </Button>
      </div>
    </AccordionItem>
  );
}
