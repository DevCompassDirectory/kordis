// Per persoon in Inhuur (J2 3, ARCHITECTUUR 3.101): who is on the project, in groups. Eigen medewerkers with
// their shifts; Ingehuurd with the job, where it stands and the one next action; people hired without shifts
// stand here too. Then the days as columns. Afgewezen en geannuleerd is folded shut. Crew van een leverancier gets its group with the crew
// pages (P.12). A person opens his panel: his shifts, Herinner, Bericht sturen, Annuleren, Naar Dossiers.
import { useText } from "~/core/i18n/useText";
import { Disclosure, List, ListGroup, ListRow } from "~/core/ui";
import { PersonRow } from "~/modules/projects/components/PersonRow";
import { PersonGrid } from "~/modules/projects/components/team/PersonGrid";
import { isClosed, type People, type PeoplePerson } from "~/modules/projects/people";
import type { Planning } from "~/modules/projects/planning";
import { gridRows } from "~/modules/projects/team";

export function TeamPeople({
  projectId,
  planning,
  people,
  roleNames,
  onOpen,
  onMessage,
  onCancel,
  onChanged,
}: {
  projectId: string;
  planning: Planning | null;
  people: People;
  roleNames: Map<string, string>;
  onOpen: (person: PeoplePerson) => void;
  onMessage: (person: PeoplePerson) => void;
  onCancel: (person: PeoplePerson) => void;
  onChanged: () => void;
}) {
  const text = useText();
  const staff = planning ? gridRows(planning).filter((row) => [...row.cells.values()].some((cell) => cell.some(({ person }) => person.kind === "employee"))) : [];
  const open = people.people.filter((p) => !isClosed(p.step));
  const closed = people.people.filter((p) => isClosed(p.step));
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

  if (staff.length === 0 && people.people.length === 0) {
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
      {planning && <PersonGrid planning={planning} roleNames={roleNames} />}
      {closed.length > 0 && (
        <Disclosure summary={text("team.person.closed")}>
          <List columns={["1fr", "auto"]}>{closed.map(row)}</List>
        </Disclosure>
      )}
    </div>
  );
}
