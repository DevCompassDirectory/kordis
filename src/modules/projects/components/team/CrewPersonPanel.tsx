// The panel of a crewlid of a supplier in Per persoon (J2 3): his name and the supplier, his shifts on this project,
// and only whether a required certificate is missing (PL-2). Never whether he is employed or a zzp'er, never a
// price. Plek intrekken per shift, on the line of the shift, for whoever may ask crew. The panel says whose crew he
// is, so a shift only says what its place is when that is something else, such as Afgemeld.
import { useText } from "~/core/i18n/useText";
import { CertificateFlag, StatusChip } from "~/core/patterns";
import { Button, List, SidePanel } from "~/core/ui";
import {
  ShiftListRow,
  shiftColumns,
} from "~/modules/projects/components/team/ShiftListRow";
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

export function CrewPersonPanel({
  person,
  supplierName,
  planning,
  crew,
  roleNames,
  onWithdraw,
  onClose,
}: CrewPersonPanelProps) {
  const text = useText();
  const places = person.assignmentIds
    .map((id) => crew.slots.find((s) => s.assignmentId === id))
    .flatMap((slot) => {
      const shift = slot
        ? planning?.shifts.find((s) => s.id === slot.shiftId)
        : undefined;
      return slot && shift ? [{ slot, shift }] : [];
    })
    .sort((a, b) => a.shift.startsAt.localeCompare(b.shift.startsAt));
  return (
    <SidePanel open onClose={onClose} title={person.name}>
      <div className="flex flex-col gap-4" data-crew-person-panel={person.key}>
        <div className="flex flex-col gap-2">
          <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
            {text("people.crew.title", { supplier: supplierName })}
          </p>
          {person.missing && (
            <span>
              <CertificateFlag state="missing">
                {text("status.slot.missing")}
              </CertificateFlag>
            </span>
          )}
        </div>
        {places.length > 0 && (
          <List columns={shiftColumns}>
            {places.map(({ slot, shift }) => (
              <ShiftListRow
                key={slot.assignmentId}
                day={shift.day}
                startsAt={shift.startsAt}
                endsAt={shift.endsAt}
                name={shift.name}
                roleName={roleNames.get(slot.roleId)}
                note={
                  slot.state !== "crew" ? (
                    <span className="mt-1">
                      <StatusChip
                        status={{ kind: "slot", state: slot.state }}
                      />
                    </span>
                  ) : undefined
                }
                trailing={
                  onWithdraw ? (
                    <span data-crew-place={slot.assignmentId}>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => onWithdraw(slot.assignmentId)}
                      >
                        {text("team.crew.cancelSlot")}
                      </Button>
                    </span>
                  ) : undefined
                }
              />
            ))}
          </List>
        )}
      </div>
    </SidePanel>
  );
}
