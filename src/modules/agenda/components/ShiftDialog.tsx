// A shift opened from the agenda (G1, TEKSTEN-APP-MPA 21): the project, the role, the time and the state, and
// Afmelden while it has not begun. A shift of a job links to the job (F4); an employee has no page for it, and gets
// the link to the chat of the project (J4, P.14). A crewlid of a supplier does not: crewleden do not read along.
import "~/core/i18n/jobs";
import "~/core/i18n/messages";
import { Link } from "react-router";
import { useState } from "react";
import { today } from "~/core/i18n/format";
import { formatShortDay } from "~/core/i18n/format";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import { SignOffDialog, shiftDayOf, useShiftText } from "~/core/patterns";
import { href } from "~/core/routing/paths";
import { Button, DefinitionRow, Modal, useToast } from "~/core/ui";
import {
  type AgendaShift,
  holdsShift,
  signOffRefusal,
  signOffShift,
} from "~/modules/agenda/agenda";

const stateWord = (s: AgendaShift): TextKey =>
  s.state === "awaiting_times"
    ? "status.shift.awaiting_times"
    : s.confirmed
      ? "status.shift.confirmed"
      : "status.shift.unconfirmed";

export function ShiftDialog({
  shift,
  onClose,
  onChanged,
}: {
  shift: AgendaShift | null;
  onClose: () => void;
  onChanged: () => void;
}) {
  const text = useText();
  const toast = useToast();
  const shiftText = useShiftText();
  const [signingOff, setSigningOff] = useState(false);
  if (!shift) return null;
  const canSignOff = holdsShift(shift) && shift.day >= today();
  const time = shiftText({
    day: shift.day,
    startsAt: shift.startsAt,
    endsAt: shift.endsAt,
  });
  const line = {
    day: shift.day,
    startsAt: shift.startsAt,
    endsAt: shift.endsAt,
    name: shift.shiftName,
    roleName: shift.roleName,
  };

  return (
    <>
      <Modal
        open={!signingOff}
        onClose={onClose}
        title={text("agenda.card.title", {
          shift: shift.shiftName,
          date: formatShortDay(shift.day),
        })}
        footer={
          <>
            {canSignOff && (
              <Button variant="ghost" onClick={() => setSigningOff(true)}>
                {text("shift.signOff")}
              </Button>
            )}
            {shift.bookingId && (
              <Button
                variant="primary"
                href={href("job", { id: shift.bookingId })}
              >
                {text("job.todo.view")}
              </Button>
            )}
          </>
        }
      >
        <dl data-shift-card={shift.id} className="m-0 flex flex-col gap-2">
          <DefinitionRow label={text("agenda.card.project")}>
            {shift.projectName}
          </DefinitionRow>
          <DefinitionRow label={text("agenda.card.role")}>
            {shift.roleName}
          </DefinitionRow>
          <DefinitionRow label={text("agenda.card.time")}>{time}</DefinitionRow>
          <DefinitionRow label={text("agenda.card.status")}>
            {text(stateWord(shift))}
          </DefinitionRow>
        </dl>
        {shift.kind === "employee" && (
          <p className="m-0 mt-4">
            <Link
              to={href("conversation", {
                soort: "project",
                id: shift.projectId,
              })}
            >
              {text("chat.open")}
            </Link>
          </p>
        )}
      </Modal>
      <SignOffDialog
        open={signingOff}
        onClose={() => setSigningOff(false)}
        shifts={[
          { id: shift.id, line: { ...line, day: shiftDayOf(shift.startsAt) } },
        ]}
        body={shift.kind === "crew" ? text("shift.signOff.crew") : undefined}
        canPropose={shift.kind === "booking"}
        onConfirm={async (ids, proposal) => {
          const result = await signOffShift(ids[0]!, proposal);
          if (!result.ok) return signOffRefusal(result) ?? false;
          toast.confirm(text("shift.signOff.done"));
          onClose();
          onChanged();
          return true;
        }}
      />
    </>
  );
}
