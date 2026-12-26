// Per persoon in Inhuur (J2 3, ARCHITECTUUR 3.101): who is on the project, in groups, each group a card as on the
// Startpunt with its rows from edge to edge. Eigen medewerkers with their roles and shifts; Ingehuurd with the job,
// where it stands and the one next action; people hired without shifts stand here too. Crew van een leverancier has
// a card per supplier (P.13a, D10): per name his roles, his shifts and whether a required certificate is missing; the
// card says whose crew it is, so the row does not; his name opens his panel (CrewPersonPanel) with Plek intrekken.
// Never whether he is employed or a zzp'er, never a price. Afgewezen en geannuleerd is folded shut, as one more card.
// The days as columns (PersonGrid) stand under the page, at full width (ProjectTeamTab). A person opens his panel:
// his shifts, Herinner, Bericht sturen, Annuleren, Naar Dossiers.
import { Fragment, type ReactNode } from "react";
import { useText } from "~/core/i18n/useText";
import { CertificateFlag, personStepColumns } from "~/core/patterns";
import {
  Accordion,
  AccordionCount,
  AccordionItem,
  Avatar,
  Card,
  cx,
  focusRing,
  List,
  ListRow,
} from "~/core/ui";
import { PersonRow } from "~/modules/projects/components/PersonRow";
import {
  isClosed,
  type People,
  type PeoplePerson,
} from "~/modules/projects/people";
import type { Planning } from "~/modules/projects/planning";
import {
  type CrewGroup,
  type CrewPerson,
  type CrewRequests,
  crewGroups,
  gridRows,
} from "~/modules/projects/team";

/** Who, and whether a required certificate is missing: the columns of the staff and the crew rows. */
const nameColumns = ["minmax(0,1fr)", "auto"] as const;

export function TeamPeople({
  projectId,
  planning,
  people,
  roleNames,
  onOpen,
  onMessage,
  onCancel,
  onChanged,
  crew,
  onOpenCrew,
}: {
  projectId: string;
  planning: Planning | null;
  people: People;
  roleNames: Map<string, string>;
  onOpen: (person: PeoplePerson) => void;
  onMessage: (person: PeoplePerson) => void;
  onCancel: (person: PeoplePerson) => void;
  onChanged: () => void;
  /** The crew requests of the project (crew_request_names). */
  crew?: CrewRequests;
  /** Opens the panel of a crewlid of a supplier. */
  onOpenCrew?: (person: CrewPerson, group: CrewGroup) => void;
}) {
  const text = useText();
  const staff = planning
    ? gridRows(planning, crew).filter((row) =>
        [...row.cells.values()].some((cell) =>
          cell.some(({ person }) => person.kind === "employee"),
        ),
      )
    : [];
  const open = people.people.filter((p) => !isClosed(p.step));
  const closed = people.people.filter((p) => isClosed(p.step));
  const suppliers = crewGroups(crew);
  const roleName = (id: string) =>
    roleNames.get(id) ?? people.roles.find((r) => r.id === id)?.name ?? "";
  const row = (person: PeoplePerson) => (
    <PersonRow
      key={person.id}
      place="team"
      projectId={projectId}
      person={person}
      viewer={people.viewer}
      roleName={roleName}
      onOpen={() => onOpen(person)}
      onMessage={() => onMessage(person)}
      onCancel={() => onCancel(person)}
      onChanged={onChanged}
    />
  );

  if (
    staff.length === 0 &&
    people.people.length === 0 &&
    suppliers.length === 0
  ) {
    return (
      <Card>
        <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
          {text("team.person.empty")}
        </p>
      </Card>
    );
  }

  return (
    <div data-team-people="" className="flex flex-col gap-4">
      {staff.length > 0 && (
        <Card
          title={text("team.person.group.staff")}
          count={staff.length}
          as="h2"
          flush
        >
          <List bare columns={nameColumns}>
            {staff.map((member) => {
              const shifts = [...member.cells.values()].flat();
              const roles = [
                ...new Set(shifts.map(({ person }) => roleName(person.roleId))),
              ];
              return (
                <ListRow
                  key={member.key}
                  lead={<Avatar name={member.name} size="md" tone="pink" />}
                  primary={
                    <Who
                      name={member.name}
                      detail={[
                        roles.join(", "),
                        text("shift.count", { count: shifts.length }),
                      ]}
                    />
                  }
                />
              );
            })}
          </List>
        </Card>
      )}
      {open.length > 0 && (
        <Card
          title={text("team.person.group.hired")}
          count={open.length}
          as="h2"
          flush
        >
          <List bare columns={personStepColumns}>
            {open.map(row)}
          </List>
        </Card>
      )}
      {suppliers.map((group) => (
        <div key={group.connectionId} data-crew-group={group.connectionId}>
          <Card
            title={text("people.crew.title", { supplier: group.supplierName })}
            count={group.people.length}
            as="h2"
            flush
          >
            <p
              className={cx(
                "m-0 px-4 py-2.5 text-[13px] leading-5 text-text-secondary",
                group.people.length > 0 && "border-b border-border-subtle",
              )}
            >
              {text(
                group.people.length === 0
                  ? "people.crew.waiting"
                  : "people.crew.note",
                { supplier: group.supplierName },
              )}
            </p>
            {group.people.length > 0 && (
              <List bare columns={nameColumns}>
                {group.people.map((p) => (
                  <ListRow
                    key={p.key}
                    lead={<Avatar name={p.name} size="md" tone="lila" />}
                    primary={
                      <Who
                        name={p.name}
                        onOpen={
                          onOpenCrew ? () => onOpenCrew(p, group) : undefined
                        }
                        detail={[
                          p.roleIds.map(roleName).join(", "),
                          text("shift.count", { count: p.shifts }),
                        ]}
                      />
                    }
                    secondary={
                      p.missing
                        ? [
                            <CertificateFlag key="missing" state="missing">
                              {text("status.slot.missing")}
                            </CertificateFlag>,
                          ]
                        : []
                    }
                    stackOnPhone
                  />
                ))}
              </List>
            )}
          </Card>
        </div>
      ))}
      {closed.length > 0 && (
        <Accordion separate>
          <AccordionItem
            title={text("team.person.closed")}
            aside={<AccordionCount>{closed.length}</AccordionCount>}
            flush
          >
            <List bare columns={personStepColumns}>
              {closed.map(row)}
            </List>
          </AccordionItem>
        </Accordion>
      )}
    </div>
  );
}

/**
 * The name and one quiet line under it, as in a PersonStepRow. With onOpen the name opens his panel. The dot
 * stands outside the parts, so the line breaks after it.
 */
function Who({
  name,
  detail,
  onOpen,
}: {
  name: string;
  detail: string[];
  onOpen?: () => void;
}) {
  const parts = detail.filter((part) => part !== "");
  const line: ReactNode = parts.map((part, index) => (
    <Fragment key={index}>
      {index > 0 && " · "}
      <span>{part}</span>
    </Fragment>
  ));
  return (
    <span className="block min-w-0">
      {onOpen ? (
        <button
          type="button"
          onClick={onOpen}
          className={cx(
            "block max-w-full cursor-pointer truncate rounded-sm text-left text-[14px] leading-5 font-medium text-text-primary hover:underline hover:underline-offset-2",
            focusRing,
          )}
        >
          {name}
        </button>
      ) : (
        <span className="block truncate text-[14px] leading-5 font-medium">
          {name}
        </span>
      )}
      {parts.length > 0 && (
        <span className="block text-[12px] leading-[18px] font-normal text-text-muted tabular-nums">
          {line}
        </span>
      )}
    </span>
  );
}
