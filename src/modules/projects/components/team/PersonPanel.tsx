// The panel of a person in Inhuur (J2 3): his shifts on this project with what each place is, and what you can do
// with his job: Herinner while he has not answered, Bericht sturen, Annuleren, and Naar Dossiers once he
// accepted. A concept only has Verder. Opens from Per persoon, or with ?persoon= from a dossier (E4.1 4).
import { useState } from "react";
import { useText } from "~/core/i18n/useText";
import { ShiftLine } from "~/core/patterns";
import { href } from "~/core/routing/paths";
import type { TextKey } from "~/core/i18n/resources";
import { Button, Modal, useToast } from "~/core/ui";
import { isClosed, type PeoplePerson, remindable, remindBooking } from "~/modules/projects/people";
import type { Planning } from "~/modules/projects/planning";
import { teamPeople } from "~/modules/projects/team";

export function PersonPanel({
  projectId,
  person,
  planning,
  roleNames,
  canEdit,
  onClose,
  onMessage,
  onCancel,
  onChanged,
}: {
  projectId: string;
  person: PeoplePerson;
  planning: Planning | null;
  roleNames: Map<string, string>;
  canEdit: boolean;
  onClose: () => void;
  onMessage: () => void;
  onCancel: () => void;
  onChanged: () => void;
}) {
  const text = useText();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const shifts = (planning?.shifts ?? []).flatMap((shift) =>
    teamPeople(shift)
      .filter((p) => p.bookingId === person.id && p.state !== null)
      .map((p) => ({ shift, place: p })),
  );

  async function remind() {
    setBusy(true);
    const result = await remindBooking(person.id);
    setBusy(false);
    if (result.ok) {
      toast.confirm(text("status.step.reminded"));
      onChanged();
    } else if (result.error.code === "rate_limited") {
      toast.confirm(text("status.step.remindLimit"));
    } else {
      toast.problem(text("common.state.failed.title"));
    }
  }

  const draft = person.step === "draft";
  return (
    <Modal open onClose={onClose} title={person.personName}>
      <div className="flex flex-col gap-5" data-person-panel={person.id}>
        {person.businessName && <p className="m-0 text-[14px] leading-[22px] text-text-secondary">{person.businessName}</p>}
        {shifts.length > 0 && (
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {shifts.map(({ shift, place }) => (
              <li key={place.id} className="flex flex-wrap items-baseline justify-between gap-x-3">
                <ShiftLine day={shift.day} startsAt={place.startsAt ?? shift.startsAt} endsAt={place.endsAt ?? shift.endsAt} name={shift.name} roleName={roleNames.get(place.roleId)} />
                <span className="text-[13px] leading-5 text-text-secondary">{text(`status.slot.${place.state}` as TextKey)}</span>
              </li>
            ))}
          </ul>
        )}
        <div className="flex flex-wrap gap-2">
          {draft ? (
            <Button variant="primary" href={`${href("projectHire", { id: projectId })}?concept=${person.id}`}>
              {text("status.step.action.draft")}
            </Button>
          ) : (
            <>
              {canEdit && remindable.includes(person.step) && !person.remindedToday && (
                <Button variant="secondary" loading={busy} onClick={() => void remind()}>
                  {text("status.step.action.invited")}
                </Button>
              )}
              <Button variant="secondary" onClick={onMessage}>
                {text("people.menu.message")}
              </Button>
              {person.accepted && (
                <Button variant="secondary" href={href("projectDossiers", { id: projectId })}>
                  {text("team.person.toDossiers")}
                </Button>
              )}
              {canEdit && !isClosed(person.step) && (
                <Button variant="danger" onClick={onCancel}>
                  {text("people.menu.cancel")}
                </Button>
              )}
            </>
          )}
        </div>
      </div>
    </Modal>
  );
}
