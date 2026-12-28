// One setting of T9: its name, its value, the bounds and when it changed. Editable ones get a number and
// Opslaan; the database checks the bounds again and logs the change (ARCHITECTUUR 3.55).
import { useState } from "react";
import { type AppSetting, saveSetting } from "~/core/auth/admin";
import { formatMomentDate } from "~/core/i18n/format";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import { Button, Field, Switch, TextInput, useToast } from "~/core/ui";
import type { SettingUnit } from "~/modules/admin/settingGroups";

export function SettingRow({ setting, unit, onSaved }: { setting: AppSetting; unit: SettingUnit; onSaved: () => void }) {
  const text = useText();
  const toast = useToast();
  const [typed, setTyped] = useState(String(setting.value));
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const name = text(`admin.settings.name.${setting.key}` as TextKey);
  const changed = text("admin.settings.changed", { date: formatMomentDate(setting.updated_at) });

  if (!setting.editable)
    return (
      <div data-setting={setting.key} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-border-subtle py-3 last:border-b-0">
        <p className="m-0 min-w-0 text-[15px] text-text-primary">{name}</p>
        <p className="m-0 text-[15px] font-medium tabular-nums">{text(`admin.settings.unit.${unit as "days" | "months"}`, { count: setting.value })}</p>
      </div>
    );

  if (unit === "switch") return <SwitchRow setting={setting} name={name} changed={changed} onSaved={onSaved} />;

  const range = text(`admin.settings.range.${unit as "days" | "months"}`, { min: setting.min_value ?? 0, max: setting.max_value ?? 0 });
  const dirty = typed.trim() !== String(setting.value);

  async function save() {
    const value = /^\d+$/.test(typed.trim()) ? Number(typed.trim()) : NaN;
    if (!Number.isInteger(value) || value < (setting.min_value ?? 0) || value > (setting.max_value ?? Infinity)) {
      setProblem(text("admin.settings.error.out_of_range"));
      return;
    }
    setBusy(true);
    setProblem(null);
    const answer = await saveSetting(setting.key, value).catch(() => null);
    setBusy(false);
    if (answer === "ok") {
      toast.confirm(text("admin.settings.saved", { name }));
      onSaved();
    } else if (answer === "out_of_range" || answer === "locked") {
      setProblem(text(`admin.settings.error.${answer}`));
    } else {
      setProblem(text("common.state.failed.body"));
    }
  }

  return (
    <div data-setting={setting.key} className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2 border-b border-border-subtle py-4 last:border-b-0">
      <div className="min-w-0 flex-1 basis-[260px]">
        <p className="m-0 text-[15px] font-medium text-text-primary">{name}</p>
        <p className="m-0 text-[13px] text-text-secondary">{changed}</p>
      </div>
      <div className="flex items-start gap-3">
        <div className="w-[120px]">
          <Field label={text(`admin.settings.unit.${unit as "days" | "months"}.label`)} hint={problem ? undefined : range} error={problem ?? undefined}>
            <TextInput name={setting.key} value={typed} onChange={setTyped} />
          </Field>
        </div>
        <div className="pt-[26px]">
          <Button variant="secondary" size="sm" loading={busy} disabled={!dirty} onClick={() => void save()}>
            {text("admin.settings.save")}
          </Button>
        </div>
      </div>
    </div>
  );
}

/** An on or off setting (1 or 0): a switch that saves at once, as a Switch does (ARCHITECTUUR 3.141). */
function SwitchRow({ setting, name, changed, onSaved }: { setting: AppSetting; name: string; changed: string; onSaved: () => void }) {
  const text = useText();
  const toast = useToast();
  const [on, setOn] = useState(Number(setting.value) === 1);
  const [problem, setProblem] = useState(false);

  async function change(value: boolean) {
    setOn(value);
    setProblem(false);
    const answer = await saveSetting(setting.key, value ? 1 : 0).catch(() => null);
    if (answer === "ok") {
      toast.confirm(text("admin.settings.saved", { name }));
      onSaved();
    } else {
      setOn(!value);
      setProblem(true);
    }
  }

  return (
    <div data-setting={setting.key} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-border-subtle py-4 last:border-b-0">
      <div className="min-w-0 flex-1 basis-[260px]">
        <p className="m-0 text-[15px] font-medium text-text-primary">{name}</p>
        <p className="m-0 text-[13px] text-text-secondary">{problem ? text("common.state.failed.body") : changed}</p>
      </div>
      <div className="flex items-center gap-3">
        <span className="text-[14px] text-text-secondary">{text(on ? "admin.settings.switch.on" : "admin.settings.switch.off")}</span>
        <Switch name={setting.key} checked={on} onChange={(value) => void change(value)} label={name} hideLabel />
      </div>
    </div>
  );
}
