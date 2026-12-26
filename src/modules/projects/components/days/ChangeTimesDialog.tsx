// Tijden aanpassen with people on the shift (J1 5): first how it goes on per kind of person, then the change.
import { useText } from "~/core/i18n/useText";
import { ConfirmDialog } from "~/core/ui";
import type { PlanningShift } from "~/modules/projects/planning";

export function ChangeTimesDialog({
  shift,
  onClose,
  onConfirm,
}: {
  shift: PlanningShift;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}) {
  const text = useText();
  const kinds = new Set(shift.people.map((p) => p.kind));
  return (
    <ConfirmDialog
      open
      onClose={onClose}
      title={text("days.change.title", { shift: shift.name })}
      body={
        <div className="flex flex-col gap-2">
          <p className="m-0">{text("days.change.body")}</p>
          <ul className="m-0 flex flex-col gap-1 pl-5">
            {kinds.has("employee") && <li>{text("days.change.employee")}</li>}
            {kinds.has("booking") && <li>{text("days.change.worker")}</li>}
            {kinds.has("crew") && <li>{text("days.change.crew")}</li>}
          </ul>
        </div>
      }
      confirmVerb={text("days.change.confirm")}
      onConfirm={onConfirm}
    />
  );
}
