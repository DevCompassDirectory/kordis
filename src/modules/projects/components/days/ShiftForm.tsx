// Shift toevoegen and changing a shift (J1 4): a free name, a begin and an end, also past midnight, and per role
// of the project a number. A role that is not there yet is made here with only a name. Changing the times of a
// shift with people on it asks first how it goes on (ChangeTimesDialog). A new shift can start from one that is
// on the project already: one click takes its name, its times and who is needed (ARCHITECTUUR 3.96).
import { useState } from "react";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import { RolePicker, shiftTimeZone } from "~/core/patterns";
import {
  Button,
  Field,
  InlineNotice,
  Modal,
  NumberInput,
  TextInput,
  TimeInput,
} from "~/core/ui";
import { formatTime } from "~/core/i18n/format";
import type { PlanningShift } from "~/modules/projects/planning";
import {
  endsNextDay,
  shiftSchema,
  type ShiftValues,
} from "~/modules/projects/shiftSchema";

export interface ShiftFormProps {
  open: boolean;
  onClose: () => void;
  title: string;
  shift: PlanningShift | null;
  /** headcount: how many the role asks; a role you tick on a shift starts there, and you can change it. */
  roles: Array<{ id: string; name: string; headcount?: number }>;
  onCreateRole: (name: string) => Promise<{ id: string }>;
  /** Saves; returns a text key to show in the form when it did not work. */
  onSave: (
    values: ShiftValues,
    timesChanged: boolean,
  ) => Promise<TextKey | null>;
  /** Shifts already on the project, one of each kind, to start a new one from. */
  earlier?: PlanningShift[];
}

/** One of each kind of shift on the project: the same name, times and needs count once. */
export function shiftKinds(shifts: PlanningShift[]): PlanningShift[] {
  const seen = new Map<string, PlanningShift>();
  for (const shift of shifts) {
    const v = startValues(shift);
    const key = JSON.stringify([
      v.name.trim().toLowerCase(),
      v.startsAt,
      v.endsAt,
      [...v.needs].sort((a, b) => a.roleId.localeCompare(b.roleId)),
    ]);
    if (!seen.has(key)) seen.set(key, shift);
  }
  return [...seen.values()];
}

const startValues = (shift: PlanningShift | null): ShiftValues => ({
  name: shift?.name ?? "",
  startsAt: shift ? formatTime(shift.startsAt, shiftTimeZone) : "08:00",
  endsAt: shift ? formatTime(shift.endsAt, shiftTimeZone) : "17:00",
  needs: shift?.needs.map((n) => ({ roleId: n.roleId, count: n.count })) ?? [],
});

export function ShiftForm({
  open,
  onClose,
  title,
  shift,
  roles,
  onCreateRole,
  onSave,
  earlier = [],
}: ShiftFormProps) {
  const text = useText();
  const [values, setValues] = useState<ShiftValues>(() => startValues(shift));
  const [errors, setErrors] = useState<
    Partial<Record<"name" | "endsAt", TextKey>>
  >({});
  const [problem, setProblem] = useState<TextKey | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (patch: Partial<ShiftValues>) =>
    setValues((v) => ({ ...v, ...patch }));
  const roleIds = values.needs.map((n) => n.roleId);
  // A number the planner emptied to type another one stays empty, instead of jumping to 1 under his cursor.
  const [emptied, setEmptied] = useState<string[]>([]);
  const before = startValues(shift);
  const timesChanged =
    shift !== null &&
    (before.startsAt !== values.startsAt || before.endsAt !== values.endsAt);

  async function save() {
    const parsed = shiftSchema.safeParse(values);
    if (!parsed.success) {
      const found: Partial<Record<"name" | "endsAt", TextKey>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] === "name" ? "name" : "endsAt";
        found[key] ??= issue.message as TextKey;
      }
      return setErrors(found);
    }
    setErrors({});
    setBusy(true);
    setProblem(null);
    try {
      setProblem(await onSave(parsed.data, timesChanged));
    } catch {
      setProblem("common.error.generic");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      footer={
        <>
          <Button onClick={onClose}>{text("common.cancel")}</Button>
          <Button variant="primary" onClick={() => void save()} loading={busy}>
            {text("common.save")}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-5" data-shift-form="">
        {shift === null && earlier.length > 0 && (
          <div data-shift-earlier="" className="flex flex-col gap-2">
            <span className="text-[13px] leading-5 font-medium text-text-primary">
              {text("days.shift.earlier")}
            </span>
            <div className="flex flex-wrap gap-2">
              {earlier.map((e) => {
                const v = startValues(e);
                return (
                  <Button key={e.id} size="sm" onClick={() => setValues(v)}>
                    {text(
                      endsNextDay(v.startsAt, v.endsAt)
                        ? "shift.line.nextDay"
                        : "shift.line",
                      { name: v.name, start: v.startsAt, end: v.endsAt },
                    )}
                  </Button>
                );
              })}
            </div>
            <p className="m-0 text-[12px] leading-4 text-text-muted">
              {text("days.shift.earlier.hint")}
            </p>
          </div>
        )}
        <Field
          label={text("days.shift.name")}
          hint={text("days.shift.name.hint")}
          error={errors.name && text(errors.name)}
        >
          <TextInput
            name="shift-name"
            value={values.name}
            onChange={(name) => set({ name })}
          />
        </Field>
        <div className="flex flex-wrap gap-4">
          <Field label={text("days.shift.start")}>
            <TimeInput
              name="shift-start"
              value={values.startsAt}
              onChange={(startsAt) => set({ startsAt })}
            />
          </Field>
          <Field
            label={text("days.shift.end")}
            error={errors.endsAt && text(errors.endsAt)}
            hint={
              endsNextDay(values.startsAt, values.endsAt)
                ? text("days.shift.end.nextDay")
                : undefined
            }
          >
            <TimeInput
              name="shift-end"
              value={values.endsAt}
              onChange={(endsAt) => set({ endsAt })}
            />
          </Field>
        </div>
        <fieldset className="m-0 flex flex-col gap-3 border-0 p-0">
          <legend className="mb-2 p-0 text-[14px] leading-5 font-medium">
            {text("days.shift.needs")}
          </legend>
          {roles.length === 0 && (
            <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
              {text("days.noRoles")}
            </p>
          )}
          <RolePicker
            roles={roles}
            value={roleIds}
            onChange={(ids) =>
              set({
                needs: ids.map(
                  (roleId) =>
                    values.needs.find((n) => n.roleId === roleId) ?? {
                      roleId,
                      count: Math.max(
                        1,
                        roles.find((r) => r.id === roleId)?.headcount ?? 1,
                      ),
                    },
                ),
              })
            }
            onCreate={onCreateRole}
            createLabel={text("days.shift.needs.newRole")}
            createHint={text("days.shift.needs.newRole.hint")}
          />
          {values.needs.length === 0 ? (
            <p className="m-0 text-[13px] leading-5 text-text-muted">
              {text("days.shift.needs.none")}
            </p>
          ) : (
            <ul className="m-0 flex list-none flex-col gap-2 p-0">
              {values.needs.map((need) => (
                <li
                  key={need.roleId}
                  className="flex items-center justify-between gap-4"
                >
                  <span className="text-[14px]">
                    {roles.find((r) => r.id === need.roleId)?.name}
                  </span>
                  <Field label={text("days.shift.needs.count")}>
                    <NumberInput
                      name={`count-${need.roleId}`}
                      value={emptied.includes(need.roleId) ? null : need.count}
                      min={1}
                      max={500}
                      onChange={(count) => {
                        setEmptied((list) =>
                          count === null
                            ? [...list, need.roleId]
                            : list.filter((id) => id !== need.roleId),
                        );
                        if (count !== null)
                          set({
                            needs: values.needs.map((n) =>
                              n.roleId === need.roleId
                                ? { ...n, count: Math.max(1, count) }
                                : n,
                            ),
                          });
                      }
                      }
                    />
                  </Field>
                </li>
              ))}
            </ul>
          )}
        </fieldset>
        {problem && <InlineNotice variant="alert" title={text(problem)} />}
      </div>
    </Modal>
  );
}
