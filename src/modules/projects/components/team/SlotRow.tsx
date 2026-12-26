// One person on a place (J2 3): the name, the word for the place, a sign when a required certificate is missing
// and a sign at a clash. Crew of a supplier never gets a sign for a clash. The menu holds Plek leegmaken and, for
// someone with more roles on the project, Rol op deze shift. A place of crew, also one on Aangevraagd, has Plek
// intrekken and Aanvraag intrekken instead (J2 4), for whoever may ask crew; before the names it shows the
// supplier. Never an outcome of a dossier or a price.
import { useText } from "~/core/i18n/useText";
import { CertificateFlag, ClashMark, StatusChip } from "~/core/patterns";
import { Dropdown } from "~/core/ui";
import { personSlot, type TeamPerson } from "~/modules/projects/team";

export interface SlotRowProps {
  person: TeamPerson;
  canEdit: boolean;
  /** More than one role on the project: Rol op deze shift. */
  canChooseRole: boolean;
  onClear: () => void;
  onRole: () => void;
  /** A place of crew: the supplier, and the withdraws when he may ask crew. */
  crew?: { supplierName: string; onWithdraw?: () => void; onWithdrawRequest?: () => void };
}

export function SlotRow({ person, canEdit, canChooseRole, onClear, onRole, crew }: SlotRowProps) {
  const text = useText();
  const state = personSlot(person);
  if (!state) return null;
  const items = [
    ...(canChooseRole && person.kind !== "crew" ? [{ label: text("team.slot.role"), onSelect: onRole }] : []),
    ...(person.kind !== "crew" ? [{ label: text("team.clear"), onSelect: onClear, danger: true }] : []),
    ...(person.kind === "crew" && crew?.onWithdraw ? [{ label: text("team.crew.cancelSlot"), onSelect: crew.onWithdraw, danger: true }] : []),
    ...(person.kind === "crew" && crew?.onWithdrawRequest ? [{ label: text("team.crew.cancelRequest"), onSelect: crew.onWithdrawRequest, danger: true }] : []),
  ];
  const name = person.name ?? (person.kind === "crew" && crew ? crew.supplierName : text("hire.chain.someone"));
  return (
    <li data-slot={state} data-person={person.id} className="flex flex-wrap items-center justify-between gap-2 py-1.5">
      <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="text-[14px] leading-[22px] font-medium text-text-primary">{name}</span>
        <StatusChip status={{ kind: "slot", state }} />
        {person.missing === true && <CertificateFlag state="missing">{text("status.slot.missing")}</CertificateFlag>}
        {person.kind !== "crew" && person.clash && (
          <ClashMark
            audience="planner"
            ownProject={person.clash.kind === "own_project" ? { id: person.clash.projectId, name: person.clash.projectName } : undefined}
          />
        )}
      </span>
      {canEdit && items.length > 0 && <Dropdown align="end" trigger={text("team.slot.menu")} items={items} />}
    </li>
  );
}
