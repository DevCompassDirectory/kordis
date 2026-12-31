// Rol op deze shift (J1 4): the roles of the project that are not on this shift yet, each with a number that starts at
// what the role asks. With one role left it is ticked already.
import { useState } from "react";
import { useText } from "~/core/i18n/useText";
import { Button, Checkbox, Field, InlineNotice, Modal, NumberInput } from "~/core/ui";
import type { ShiftRole } from "~/modules/projects/components/days/ShiftRow";
import { longDay, useShiftTimes } from "~/modules/projects/components/days/shiftText";
import type { PlanningShift, ShiftNeed } from "~/modules/projects/planning";

export interface ShiftRoleDialogProps {
  shift: PlanningShift;
  roles: ShiftRole[];
  onClose: () => void;
  /** Every role of the project is on it already: opens Rol toevoegen. */
  onAddRole: () => void;
  /** False when it did not work. */
  onConfirm: (needs: ShiftNeed[]) => Promise<boolean>;
}

export function ShiftRoleDialog({ shift, roles, onClose, onAddRole, onConfirm }: ShiftRoleDialogProps) {
  const text = useText();
  const times = useShiftTimes()(shift);
  const left = roles.filter((role) => !shift.needs.some((n) => n.roleId === role.id));
  const [counts, setCounts] = useState<Record<string, number | null>>(() => (left.length === 1 ? { [left[0]!.id]: left[0]!.headcount } : {}));
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const needs = left.map((r) => ({ roleId: r.id, count: counts[r.id] ?? 0 })).filter((n) => n.count > 0);

  async function confirm() {
    setBusy(true);
    setFailed(false);
    const ok = await onConfirm(needs).catch(() => false);
    setBusy(false);
    if (!ok) setFailed(true);
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={text("days.shift.role.title")}
      footer={
        <>
          <Button onClick={onClose}>{text("common.cancel")}</Button>
          {left.length === 0 ? (
            <Button variant="primary" onClick={onAddRole}>
              {text("days.shift.role.toProject")}
            </Button>
          ) : (
            <Button variant="primary" loading={busy} disabled={needs.length === 0} onClick={() => void confirm()}>
              {text("days.shift.role.confirm", { count: Math.max(1, needs.length) })}
            </Button>
          )}
        </>
      }
    >
      <div data-shift-roles="" className="flex flex-col gap-4 pb-4">
        <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
          {left.length === 0 ? text("days.shift.role.none") : text("days.shift.role.body", { day: longDay(shift.day), shift: shift.name, times })}
        </p>
        {left.length > 0 && (
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {left.map((role) => {
              const on = role.id in counts;
              return (
                <li key={role.id} data-role-left={role.id} className="flex min-h-[34px] items-center justify-between gap-4">
                  <Checkbox
                    name={`role-${role.id}`}
                    checked={on}
                    onChange={(tick) =>
                      setCounts((now) => {
                        const next = { ...now };
                        if (tick) next[role.id] = role.headcount;
                        else delete next[role.id];
                        return next;
                      })
                    }
                  >
                    {role.name}
                  </Checkbox>
                  {on && (
                    <Field label={text("days.shift.role.count", { role: role.name })} hideLabel>
                      <NumberInput
                        name={`role-count-${role.id}`}
                        look="stepper"
                        stepperSize="row"
                        min={1}
                        max={500}
                        value={counts[role.id] ?? null}
                        onChange={(count) => setCounts((now) => ({ ...now, [role.id]: count }))}
                      />
                    </Field>
                  )}
                </li>
              );
            })}
          </ul>
        )}
        {failed && (
          <div role="alert">
            <InlineNotice variant="alert" title={text("common.error.generic")} />
          </div>
        )}
      </div>
    </Modal>
  );
}
