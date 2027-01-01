// A project in the list (E2 3, O.44), as a row of the Accordion list (ARCHITECTUUR 3.102), as .plist in the proef.
// Closed: the name with the reference and the end client, the period and the place, the stand, the places, and what
// waits on you as a link to that step. Open: the places, the dossiers, the costs and the lead, and the way on. A count
// is a count: no colour per project (E2 8). The raming comes in O.54; until then Kosten says there is none yet, and only
// owner and planner see it.
import "~/core/i18n/projects";
import { formatList, formatMoney, formatShortDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { FillTrack, ProjectStand } from "~/core/patterns";
import { href } from "~/core/routing/paths";
import { AccordionItem, Button, cx, focusRing } from "~/core/ui";
import { useProjectPeriod } from "~/modules/projects/components/projectFacts";
import { countryKey, isWorkCountry, leadName, type Project, type ProjectWait, projectWait } from "~/modules/projects/projects";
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

/** The grid of the columns from 560 on: Project, Periode en plaats, Stand, Plekken, Wat op je wacht. */
export const projectColumns = "minmax(0,1.6fr) minmax(0,1.2fr) 96px minmax(120px,1fr) 150px";

/** Where a wait goes: Inplannen, Dossiers or Uitvragen. */
function waitStep(wait: ProjectWait): "team" | "dossiers" | "ask" {
  if (wait.kind === "dossiers") return "dossiers";
  return wait.kind === "open" ? "ask" : "team";
}

const stepRoute = { team: "projectTeam", dossiers: "projectDossiers", ask: "projectAsk" } as const;

function Detail({ label, value, notes }: { label: string; value: string; notes: Array<string | null> }) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5">
      <dt className="text-[12px] leading-4 font-semibold text-text-secondary">{label}</dt>
      <dd className="m-0 text-[14px] leading-5">{value}</dd>
      {notes.filter(Boolean).map((note, index) => (
        <dd key={index} className="m-0 text-[13px] leading-5 text-text-secondary">
          {note}
        </dd>
      ))}
    </div>
  );
}

export function ProjectRow({ project, today }: { project: Project; today: string }) {
  const text = useText();
  const place = useProjectPlace()(project);
  const period = useProjectPeriod()(project);
  const figures = stepFigures(project.people);
  const wait = projectWait(project, figures.dossiersWaiting, today);
  const places = project.places;
  const total = places?.total ?? 0;
  const open = places ? places.total - places.filled : 0;
  const waitText = wait ? (wait.kind === "confirm" ? text("projects.wait.confirm") : text(`projects.wait.${wait.kind}`, { count: wait.count })) : null;
  const step = wait ? waitStep(wait) : null;

  const placesValue =
    places && total > 0
      ? formatList(
          [
            text("projects.row.places.firm", { count: places.firm }),
            places.filled > places.firm ? text("projects.row.places.tentative", { count: places.filled - places.firm }) : null,
            open > 0 ? text("projects.row.places.open", { count: open }) : null,
          ].filter((part): part is string => part !== null),
        )
      : text("projects.row.places.none");
  const shifts =
    places && places.shifts > 0 ? text("projects.row.shifts", { count: places.shifts, days: text("projects.row.days", { count: places.days }) }) : null;

  const dossiers = figures.dossiers;
  const dossiersOpen = dossiers.total > dossiers.complete;
  const contact = project.contact?.name ?? null;
  const leads = project.leads.map(leadName);

  return (
    <AccordionItem
      title={<span data-project={project.id}>{project.name}</span>}
      meta={[project.reference, project.clientName ? text("projects.row.client", { name: project.clientName }) : null].filter(Boolean).join(" · ") || undefined}
      cells={[
        <span key="period" className="flex min-w-0 flex-col">
          <span>{period}</span>
          {place && <span className="text-text-secondary">{place}</span>}
        </span>,
        project.archivedAt ? <span key="stand" /> : <ProjectStand key="stand" {...project} />,
        total > 0 ? (
          <span key="places" className="block max-sm:max-w-52">
            <FillTrack
              firm={places!.firm}
              tentative={places!.filled - places!.firm}
              total={total}
              label={text("projects.row.places.label", { filled: places!.filled, total })}
            />
          </span>
        ) : (
          <span key="places" className="text-text-secondary">
            {text("projects.row.places.none")}
          </span>
        ),
        waitText && step ? (
          <a
            key="wait"
            data-wait={wait!.kind}
            href={href(stepRoute[step], { id: project.id })}
            className={cx("text-[12px] font-semibold whitespace-nowrap text-interactive underline-offset-2 hover:underline", focusRing)}
          >
            {waitText}
          </a>
        ) : (
          <span key="wait" />
        ),
      ]}
    >
      <dl className="m-0 grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
        <Detail label={text("projects.row.label.places")} value={placesValue} notes={[shifts]} />
        <Detail
          label={text("projects.row.label.dossiers")}
          value={
            dossiers.total > 0 ? text("projects.row.dossiers", { complete: dossiers.complete, total: dossiers.total }) : text("projects.row.dossiers.none")
          }
          notes={[
            [
              figures.dossiersWaiting > 0 ? text("projects.row.dossiers.atYou", { count: figures.dossiersWaiting }) : null,
              dossiersOpen && project.startsOn >= today ? text("projects.row.dossiers.before", { day: formatShortDay(project.startsOn) }) : null,
            ]
              .filter(Boolean)
              .join(" · ") || null,
          ]}
        />
        {project.viewer === "manager" && (
          <Detail
            label={text("projects.row.label.cost")}
            value={
              !project.cost || project.cost.estimateCents === 0
                ? text("projects.row.cost.none")
                : project.budgetCents !== null
                  ? text("projects.row.cost.value", { amount: formatMoney(project.cost.estimateCents), budget: formatMoney(project.budgetCents) })
                  : text("projects.row.cost.amount", { amount: formatMoney(project.cost.estimateCents) })
            }
            notes={
              project.cost && project.cost.estimateCents > 0
                ? [
                    project.cost.fullCents !== null
                      ? text("projects.row.cost.full", { amount: formatMoney(Math.round(project.cost.fullCents / 100) * 100, { whole: true }) })
                      : null,
                    project.budgetCents === null ? text("projects.row.cost.nobudget") : null,
                  ]
                : []
            }
          />
        )}
        <Detail
          label={text("projects.row.label.lead")}
          value={leads.length > 0 ? leads.join(", ") : text("projects.row.lead.none")}
          notes={[
            contact ? (leads.includes(contact) ? text("projects.row.contact.same") : text("projects.row.contact.other", { name: contact })) : null,
            project.contact?.phone ?? null,
          ]}
        />
      </dl>
      <div className="mt-4 flex flex-wrap justify-end gap-2 border-t border-border-faint pt-3">
        {step && <Button href={href(stepRoute[step], { id: project.id })}>{text(`projects.row.go.${step}`)}</Button>}
        <Button variant="primary" href={href("project", { id: project.id })}>
          {text("projects.row.open")}
        </Button>
      </div>
    </AccordionItem>
  );
}
