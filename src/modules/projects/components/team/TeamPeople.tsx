// Per persoon in Inhuur (J2 3, ARCHITECTUUR 3.101): who is on the project, in groups. Eigen medewerkers with
// their shifts; Ingehuurd with the job, where it stands and the one next action; people hired without shifts
// stand here too. Crew van een leverancier has a group per supplier (P.13a, D10): per name his roles, his shifts and
// whether a required certificate is missing, with Crew van een leverancier as his word; his name opens his panel
// (CrewPersonPanel) with Plek intrekken. Never whether he is employed or a zzp'er, never a price. Then the days as columns. Afgewezen en geannuleerd is folded
// shut. A person opens his panel: his shifts, Herinner, Bericht sturen, Annuleren, Naar Dossiers.
import { useText } from "~/core/i18n/useText";
import { CertificateFlag, StatusChip } from "~/core/patterns";
import { Button, Disclosure, List, ListGroup, ListRow } from "~/core/ui";
import { PersonRow } from "~/modules/projects/components/PersonRow";
import { PersonGrid } from "~/modules/projects/components/team/PersonGrid";
import { isClosed, type People, type PeoplePerson } from "~/modules/projects/people";
import type { Planning } from "~/modules/projects/planning";
import { type CrewGroup, type CrewPerson, type CrewRequests, crewGroups, gridRows } from "~/modules/projects/team";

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
  const staff = planning ? gridRows(planning, crew).filter((row) => [...row.cells.values()].some((cell) => cell.some(({ person }) => person.kind === "employee"))) : [];
  const open = people.people.filter((p) => !isClosed(p.step));
  const closed = people.people.filter((p) => isClosed(p.step));
  const suppliers = crewGroups(crew);
  const roleName = (id: string) => roleNames.get(id) ?? people.roles.find((r) => r.id === id)?.name ?? "";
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

  if (staff.length === 0 && people.people.length === 0 && suppliers.length === 0) {
    return <p className="m-0 text-[14px] leading-[22px] text-text-secondary">{text("team.person.empty")}</p>;
  }

  return (
    <div data-team-people="" className="flex flex-col gap-5">
      {staff.length > 0 && (
        <ListGroup title={text("team.person.group.staff")} count={staff.length}>
          <List columns={["1fr", "auto"]}>
            {staff.map((member) => {
              const shifts = [...member.cells.values()].flat();
              const roles = [...new Set(shifts.map(({ person }) => roleName(person.roleId)))].join(", ");
              return (
                <ListRow
                  key={member.key}
                  primary={<span className="text-[14px] leading-5 font-medium">{member.name}</span>}
                  secondary={[roles, text("shift.count", { count: shifts.length })]}
                  stackOnPhone
                />
              );
            })}
          </List>
        </ListGroup>
      )}
      {open.length > 0 && (
        <ListGroup title={text("team.person.group.hired")} count={open.length}>
          <List columns={["1fr", "auto"]}>{open.map(row)}</List>
        </ListGroup>
      )}
      {suppliers.map((group) => (
        <div key={group.connectionId} data-crew-group={group.connectionId}>
          <ListGroup title={text("people.crew.title", { supplier: group.supplierName })} count={group.people.length}>
            <li className="px-4 py-2 text-[13px] leading-5 text-text-secondary">
              {text(group.people.length === 0 ? "people.crew.waiting" : "people.crew.note", { supplier: group.supplierName })}
            </li>
            {group.people.length > 0 && (
              <List columns={["1fr", "auto"]}>
                {group.people.map((p) => (
                  <ListRow
                    key={p.key}
                    primary={
                      <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        {onOpenCrew ? (
                          <Button size="sm" variant="ghost" onClick={() => onOpenCrew(p, group)}>
                            {p.name}
                          </Button>
                        ) : (
                          <span className="text-[14px] leading-5 font-medium">{p.name}</span>
                        )}
                        {p.missing && <CertificateFlag state="missing">{text("status.slot.missing")}</CertificateFlag>}
                      </span>
                    }
                    secondary={[p.roleIds.map(roleName).join(", "), text("shift.count", { count: p.shifts })]}
                    trailing={<StatusChip status={{ kind: "slot", state: "crew" }} />}
                    stackOnPhone
                  />
                ))}
              </List>
            )}
          </ListGroup>
        </div>
      ))}
      {planning && <PersonGrid planning={planning} roleNames={roleNames} crew={crew} />}
      {closed.length > 0 && (
        <Disclosure summary={text("team.person.closed")}>
          <List columns={["1fr", "auto"]}>{closed.map(row)}</List>
        </Disclosure>
      )}
    </div>
  );
}
