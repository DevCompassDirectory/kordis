// The two settings of F5 (3.5 and 3.6): from how many busy hours a day is busy, and how long he holds days
// for an inquiry. They save on their own, a moment after the last change (COMPONENTS 4.10).
import { useEffect, useRef, useState } from "react";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import { AutosaveStatus } from "~/core/patterns";
import { Card, Field, NumberInput } from "~/core/ui";
import { type AvailabilitySettings as Settings, settingBounds } from "~/modules/passport/availability";

type SettingKey = keyof Settings;

const copy: Record<SettingKey, { title: TextKey; body: TextKey; unit: TextKey; note?: TextKey; step: number }> = {
  busyFromHours: { title: "availability.busyFrom.title", body: "availability.busyFrom.body", unit: "availability.busyFrom.unit", step: 0.5 },
  holdDays: { title: "availability.hold.title", body: "availability.hold.body", unit: "availability.hold.unit", note: "availability.hold.note", step: 1 },
};

function Setting({ field, saved, onSave }: { field: SettingKey; saved: number; onSave: (field: SettingKey, value: number) => Promise<void> }) {
  const text = useText();
  const { min, max } = settingBounds[field];
  const { title, body, unit, note, step } = copy[field];
  const [value, setValue] = useState<number | null>(saved);
  const [state, setState] = useState<"idle" | "saving" | "saved" | "failed">("idle");
  const last = useRef(saved);
  const valid = value !== null && value >= min && value <= max;

  async function save(next: number) {
    setState("saving");
    try {
      await onSave(field, next);
      last.current = next;
      setState("saved");
    } catch {
      setState("failed");
    }
  }

  useEffect(() => {
    if (!valid || value === last.current) return;
    const timer = setTimeout(() => void save(value), 600);
    return () => clearTimeout(timer);
    // save is stable enough: it only reads the field and onSave.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, valid]);

  return (
    <div className="flex flex-col gap-2" data-setting={field}>
      <Field
        label={text(title)}
        hint={note ? `${text(body)} ${text(note)}` : text(body)}
        error={value !== null && !valid ? text("availability.number.range", { min, max }) : undefined}
      >
        <NumberInput name={field} value={value} onChange={setValue} min={min} max={max} step={step} suffix={text(unit)} />
      </Field>
      <AutosaveStatus state={state} onRetry={valid ? () => void save(value) : undefined} />
    </div>
  );
}

export function AvailabilitySettings({ settings, onSave }: { settings: Settings; onSave: (field: SettingKey, value: number) => Promise<void> }) {
  return (
    <Card>
      <div className="flex flex-col gap-6">
        <Setting field="busyFromHours" saved={settings.busyFromHours} onSave={onSave} />
        <Setting field="holdDays" saved={settings.holdDays} onSave={onSave} />
      </div>
    </Card>
  );
}
