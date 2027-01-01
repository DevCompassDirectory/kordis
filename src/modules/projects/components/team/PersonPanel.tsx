// The panel of a person in Inhuur (J2 3): under his name the company and where his job stands, once; then his shifts
// on this project, where a shift only says what its place is when that is something else, such as Afgemeld (rule
// 10). What you can do with his job stands in the footer of the panel: Herinner while he has not
// answered, Bericht sturen, Annuleren, and Naar Dossiers once he accepted. A concept only has Verder. Opens from
// a dossier with ?persoon= (E4.1 4), or from Van deze plek halen on his last shift.
import { useState } from "react";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import type { TextKey } from "~/core/i18n/resources";
import type { SlotState } from "~/core/status/slot";
import { Button, List, SidePanel, useToast } from "~/core/ui";
import {
  ShiftListRow,
  shiftColumns,
} from "~/modules/projects/components/team/ShiftListRow";
import {
  isClosed,
  type PeoplePerson,
  remindable,
  remindBooking,
} from "~/modules/projects/people";
import type { Planning } from "~/modules/projects/planning";
import { personSlot, teamPeople } from "~/modules/projects/team";

/**
 * Where his job stands, as the word of his places: Geaccepteerd once he accepted, otherwise the word most of his
 * places have, such as Uitgenodigd. Null when no place has a word.
 */
export function jobPlaceState(
  accepted: boolean,
  states: Array<SlotState | null>,
): SlotState | null {
  if (accepted) return "accepted";
  const counts = new Map<SlotState, number>();
  for (const state of states)
    if (state) counts.set(state, (counts.get(state) ?? 0) + 1);
  let best: SlotState | null = null;
  for (const [state, count] of counts)
    if (best === null || count > (counts.get(best) ?? 0)) best = state;
  return best;
}

export function PersonPanel({
  projectId,
  person,
  planning,
  roleNames,
  canEdit,
  onClose,
  onMessage,
  onCancel,
  onConcept,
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
  /** Concept afmaken: the concept in Persoon inhuren over Inplannen. */
  onConcept: () => void;
  onChanged: () => void;
}) {
  const text = useText();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const shifts = (planning?.shifts ?? []).flatMap((shift) =>
    teamPeople(shift)
      .filter((p) => p.bookingId === person.id && p.state !== null)
      .map((p) => ({ shift, place: p, state: personSlot(p) })),
  );
  const jobState = jobPlaceState(
    person.accepted,
    shifts.map((s) => s.state),
  );
  const line = [
    person.businessName,
    jobState ? text(`status.slot.${jobState}` as TextKey) : null,
  ].filter(Boolean);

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
  const mayRemind =
    canEdit && remindable.includes(person.step) && !person.remindedToday;
  const mayCancel = canEdit && !isClosed(person.step);
  // The next step first: on the right from 560 pixels, on top on a phone, where the buttons stand under each
  // other at the same width. Annuleren, which ends the job, comes last and stands apart on the left.
  const wide = "max-sm:w-full";
  const footer = draft ? (
    <Button variant="primary" className={wide} onClick={onConcept}>
      {text("status.step.action.draft")}
    </Button>
  ) : (
    <div className="flex w-full flex-col gap-2 sm:flex-row-reverse sm:flex-wrap">
      {mayRemind && (
        <Button
          variant="secondary"
          className={wide}
          loading={busy}
          onClick={() => void remind()}
        >
          {text("status.step.action.invited")}
        </Button>
      )}
      {person.accepted && (
        <Button
          variant="secondary"
          className={wide}
          href={href("projectDossiers", { id: projectId })}
        >
          {text("team.person.toDossiers")}
        </Button>
      )}
      <Button variant="secondary" className={wide} onClick={onMessage}>
        {text("people.menu.message")}
      </Button>
      {mayCancel && (
        <Button
          variant="danger"
          className={`${wide} sm:mr-auto`}
          onClick={onCancel}
        >
          {text("people.menu.cancel")}
        </Button>
      )}
    </div>
  );

  return (
    <SidePanel open onClose={onClose} title={person.personName} footer={footer}>
      <div className="flex flex-col gap-4" data-person-panel={person.id}>
        {line.length > 0 && (
          <p
            data-job-state={jobState ?? undefined}
            className="m-0 text-[14px] leading-[22px] text-text-secondary"
          >
            {line.join(" · ")}
          </p>
        )}
        {shifts.length > 0 && (
          <List columns={shiftColumns}>
            {shifts.map(({ shift, place, state }) => (
              <ShiftListRow
                key={place.id}
                day={shift.day}
                startsAt={place.startsAt ?? shift.startsAt}
                endsAt={place.endsAt ?? shift.endsAt}
                name={shift.name}
                roleName={roleNames.get(place.roleId)}
                trailing={
                  state && state !== jobState ? (
                    <span data-place-state={state}>
                      {text(`status.slot.${state}` as TextKey)}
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
