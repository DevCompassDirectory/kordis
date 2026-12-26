// Shift weghalen (J1 4): after a confirmation. With people on it the dialog says who, and they hear it from us.
import { formatList } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { ConfirmDialog } from "~/core/ui";
import type { PlanningShift } from "~/modules/projects/planning";

export function RemoveShiftDialog({
  shift,
  onClose,
  onConfirm,
}: {
  shift: PlanningShift;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}) {
  const text = useText();
  const names = shift.people
    .map((p) => p.name)
    .filter((n): n is string => Boolean(n));
  return (
    <ConfirmDialog
      open
      onClose={onClose}
      title={text("days.remove.title", { shift: shift.name })}
      body={
        <div className="flex flex-col gap-2">
          <p className="m-0">{text("days.remove.body")}</p>
          {names.length > 0 && (
            <p className="m-0">
              {text("days.remove.people", { names: formatList(names) })}
            </p>
          )}
        </div>
      }
      confirmVerb={text("days.remove.confirm")}
      variant="danger"
      onConfirm={onConfirm}
    />
  );
}
