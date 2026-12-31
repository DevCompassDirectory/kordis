// Shift toevoegen and Shift wijzigen (J1 4). A new shift gets a free name, a begin and an end, a number per role of the
// project and the days it goes on. Changing one is about its name and its times; the numbers stand on the shift itself.
// The same shift never comes twice on a day: the form says where it stands and takes you there (ARCHITECTUUR 3.184).
import { useState } from "react";
import type { TextKey } from "~/core/i18n/resources";
import { formatList } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { shiftTimeOf } from "~/core/patterns";
import { Button, DateInput, Field, InlineNotice, Modal, NumberInput, TextInput, TimeInput } from "~/core/ui";
import { DayPicker } from "~/modules/projects/components/days/DayPicker";
import type { ShiftRole } from "~/modules/projects/components/days/ShiftRow";
import { longDay, shortDay, useTimes } from "~/modules/projects/components/days/shiftText";
import { type PlanningShift, shiftLike, type ShiftName, type ShiftNeed } from "~/modules/projects/planning";
import { endsNextDay, shiftSchema, type ShiftValues } from "~/modules/projects/shiftSchema";

export interface ShiftFormProps {
  /** The shift that changes, or null for a new one. */
  shift: PlanningShift | null;
  /** What was filled in, when he comes back from the window with the people. */
  draft?: { values: ShiftValues; day: string };
  /** The day that is ticked already, from Shift op deze dag. */
  day?: string;
  days: string[];
  roles: ShiftRole[];
  /** Every shift of the project, to see a double one. */
  shifts: PlanningShift[];
  /** Names used before, with their last times. */
  names: ShiftName[];
  onClose: () => void;
  /** Both save, and return a text key to show in the form when it did not work. */
  onAdd: (values: ShiftValues, needs: ShiftNeed[], days: string[]) => Promise<TextKey | null>;
  onChange: (shift: PlanningShift, values: ShiftValues, day: string, moved: boolean) => Promise<TextKey | null>;
  onRemove: (shift: PlanningShift) => void;
  /** Closes the form and shows the shift that stands there already. */
  onGoTo: (shift: PlanningShift) => void;
}

export function ShiftForm({ shift, draft, day, days, roles, shifts, names, onClose, onAdd, onChange, onRemove, onGoTo }: ShiftFormProps) {
  const text = useText();
  const times = useTimes();
  const [values, setValues] = useState<ShiftValues>(() => draft?.values ?? ({
    name: shift?.name ?? "",
    startsAt: shift ? shiftTimeOf(shift.startsAt) : "08:00",
    endsAt: shift ? shiftTimeOf(shift.endsAt) : "17:00",
  }));
  // A new shift starts from what each role asks; 0 is not on this shift.
  const [counts, setCounts] = useState<Record<string, number | null>>(() => Object.fromEntries(roles.map((r) => [r.id, r.headcount])));
  const [on, setOn] = useState<string | null>(draft?.day ?? shift?.day ?? null);
  const [chosen, setChosen] = useState<string[]>(day ? [day] : []);
  const [errors, setErrors] = useState<Partial<Record<"name" | "endsAt", TextKey>>>({});
  const [problem, setProblem] = useState<TextKey | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (patch: Partial<ShiftValues>) => setValues((v) => ({ ...v, ...patch }));

  const moved = shift !== null && (on !== shift.day || shiftTimeOf(shift.startsAt) !== values.startsAt || shiftTimeOf(shift.endsAt) !== values.endsAt);
  const unchanged = shift !== null && !moved && shift.name === values.name.trim();
  // The days that have this shift already. An old double that stays as it is, is no reason to stop.
  const taken = values.name.trim() === "" || unchanged ? [] : (shift ? (on ? [on] : []) : days).filter((d) => shiftLike(shifts, d, values, shift?.id));
  // Someone stands on it or is asked for it: the button says the window with the people comes first.
  const reaches = moved && shift !== null && (shift.people.length > 0 || shift.needs.some((n) => (n.asked ?? 0) + (n.yes ?? 0) > 0));
  const free = chosen.filter((d) => !taken.includes(d));
  const doubles = shift ? taken : chosen.filter((d) => taken.includes(d));
  const double = doubles[0] ? shiftLike(shifts, doubles[0], values, shift?.id) : undefined;
  const needs = roles.map((r) => ({ roleId: r.id, count: counts[r.id] ?? 0 })).filter((n) => n.count > 0);
  const blocked = shift ? doubles.length > 0 || !on || !days.includes(on) : needs.length === 0 || free.length === 0;

  async function save() {
    const parsed = shiftSchema.safeParse(values);
    if (!parsed.success) {
      const found: Partial<Record<"name" | "endsAt", TextKey>> = {};
      for (const issue of parsed.error.issues) found[issue.path[0] === "name" ? "name" : "endsAt"] ??= issue.message as TextKey;
      return setErrors(found);
    }
    setErrors({});
    setBusy(true);
    setProblem(null);
    try {
      setProblem(shift ? await onChange(shift, parsed.data, on!, moved) : await onAdd(parsed.data, needs, free));
    } catch {
      setProblem("common.error.generic");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      size="list"
      title={text(shift ? "days.shift.edit" : "days.shift.add")}
      footer={
        <>
          {shift && (
            <Button variant="ghost" className="mr-auto -ml-3.5 text-danger-fg! max-sm:order-last max-sm:mx-auto" onClick={() => onRemove(shift)}>
              {text("days.remove")}
            </Button>
          )}
          <Button onClick={onClose}>{text("common.cancel")}</Button>
          <Button variant="primary" onClick={() => void save()} loading={busy} disabled={blocked}>
            {shift ? text(reaches ? "days.move.look" : "common.save") : free.length > 1 ? text("days.shift.add.many", { count: free.length }) : text("days.shift.add")}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-5 pb-4" data-shift-form="">
        <div className="flex flex-col gap-2">
          <Field label={text("days.shift.name")} hint={text("days.shift.name.hint")} error={errors.name && text(errors.name)}>
            <TextInput name="shift-name" value={values.name} onChange={(name) => set({ name })} />
          </Field>
          {!shift && names.length > 0 && (
            <div data-shift-earlier="" className="flex flex-wrap items-center gap-2">
              <span className="text-[12.5px] leading-5 text-text-secondary">{text("days.shift.earlier")}</span>
              {names.map((n) => (
                <Button key={n.name} size="sm" onClick={() => setValues(n)}>
                  {n.name}
                </Button>
              ))}
            </div>
          )}
        </div>
        {shift && (
          <Field label={text("days.shift.day")}>
            <DateInput name="shift-day" value={on} min={days[0]} max={days.at(-1)} onChange={setOn} />
          </Field>
        )}
        <div className="flex flex-wrap gap-4">
          <Field label={text("days.shift.start")}>
            <TimeInput name="shift-start" value={values.startsAt} onChange={(startsAt) => set({ startsAt })} />
          </Field>
          <Field
            label={text("days.shift.end")}
            error={errors.endsAt && text(errors.endsAt)}
            hint={endsNextDay(values.startsAt, values.endsAt) ? text("days.shift.end.nextDay") : undefined}
          >
            <TimeInput name="shift-end" value={values.endsAt} onChange={(endsAt) => set({ endsAt })} />
          </Field>
        </div>
        {shift ? (
          <p className="m-0 text-[13px] leading-5 text-text-secondary">
            {text(reaches ? "days.shift.edit.people" : "days.shift.edit.nameOnly")} {text("days.shift.edit.counts")}
          </p>
        ) : (
          <>
            <fieldset className="m-0 flex min-w-0 flex-col gap-2 border-0 p-0">
              <legend className="mb-2 p-0 text-[13px] leading-5 font-medium">{text("days.shift.needs")}</legend>
              {roles.map((role) => (
                <div key={role.id} data-need={role.id} className="flex items-center justify-between gap-4">
                  <span aria-hidden="true" className="min-w-0 text-[14px] leading-5 [overflow-wrap:anywhere]">
                    {role.name}
                  </span>
                  <Field label={text("days.shift.role.count", { role: role.name })} hideLabel>
                    <NumberInput
                      name={`count-${role.id}`}
                      look="stepper"
                      stepperSize="row"
                      min={0}
                      max={500}
                      value={counts[role.id] ?? null}
                      onChange={(count) => setCounts((now) => ({ ...now, [role.id]: count }))}
                    />
                  </Field>
                </div>
              ))}
              {needs.length === 0 && <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("days.shift.needs.zero")}</p>}
            </fieldset>
            <div className="flex flex-col gap-2">
              <DayPicker
                label={text("days.shift.days")}
                days={days}
                chosen={free}
                off={taken}
                onChange={(next) => setChosen([...next, ...doubles].sort())}
              />
              {chosen.length === 0 && <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("days.shift.days.none")}</p>}
            </div>
          </>
        )}
        {double && (
          <div role="status" data-shift-double="">
            <InlineNotice
              variant="neutral"
              title={text("days.shift.duplicate.title", {
                shift: double.name,
                times: times(values.startsAt, values.endsAt),
                days: formatList(doubles.map(shortDay)),
              })}
              body={text("days.shift.duplicate.body")}
              action={
                <Button size="sm" onClick={() => onGoTo(double)}>
                  {text("days.shift.duplicate.go", { day: longDay(double.day) })}
                </Button>
              }
            />
          </div>
        )}
        {problem && (
          <div role="alert">
            <InlineNotice variant="alert" title={text(problem)} />
          </div>
        )}
      </div>
    </Modal>
  );
}
