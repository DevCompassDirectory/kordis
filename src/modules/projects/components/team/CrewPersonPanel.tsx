// The panel of a crewlid of a supplier in Per persoon (J2 3): his name and the supplier, his shifts on this project
// with what each place is, and only whether a required certificate is missing (PL-2). Never whether he is employed
// or a zzp'er, never a price. Plek intrekken per shift, for whoever may ask crew.
import { useText } from "~/core/i18n/useText";
import { CertificateFlag, ShiftLine, StatusChip } from "~/core/patterns";
import { Button, Modal } from "~/core/ui";
import type { Planning } from "~/modules/projects/planning";
import type { CrewPerson, CrewRequests } from "~/modules/projects/team";

export interface CrewPersonPanelProps {
  person: CrewPerson;
  supplierName: string;
  planning: Planning | null;
  crew: CrewRequests;
  roleNames: Map<string, string>;
  /** Absent: he may not withdraw a place, or the request no longer runs. */
  onWithdraw?: (assignmentId: string) => void;
  onClose: () => void;
}

export function CrewPersonPanel({ person, supplierName, planning, crew, roleNames, onWithdraw, onClose }: CrewPersonPanelProps) {
  const text = useText();
  const places = person.assignmentIds
    .map((id) => crew.slots.find((s) => s.assignmentId === id))
    .flatMap((slot) => {
      const shift = slot ? planning?.shifts.find((s) => s.id === slot.shiftId) : undefined;
      return slot && shift ? [{ slot, shift }] : [];
    })
    .sort((a, b) => a.shift.startsAt.localeCompare(b.shift.startsAt));
  return (
    <Modal open onClose={onClose} title={person.name}>
      <div className="flex flex-col gap-5" data-crew-person-panel={person.key}>
        <p className="m-0 text-[14px] leading-[22px] text-text-secondary">{text("people.crew.title", { supplier: supplierName })}</p>
        {person.missing && (
          <span>
            <CertificateFlag state="missing">{text("status.slot.missing")}</CertificateFlag>
          </span>
        )}
        <ul className="m-0 flex list-none flex-col gap-3 p-0">
          {places.map(({ slot, shift }) => (
            <li key={slot.assignmentId} data-crew-place={slot.assignmentId} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
              <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <ShiftLine day={shift.day} startsAt={shift.startsAt} endsAt={shift.endsAt} name={shift.name} roleName={roleNames.get(slot.roleId)} />
                <StatusChip status={{ kind: "slot", state: slot.state }} />
              </span>
              {onWithdraw && (
                <Button size="sm" variant="ghost" onClick={() => onWithdraw(slot.assignmentId)}>
                  {text("team.crew.cancelSlot")}
                </Button>
              )}
            </li>
          ))}
        </ul>
      </div>
    </Modal>
  );
}
