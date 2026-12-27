// Mijn crew zichtbaar voor deze opdrachtgever (J10, U.6): off, the client sees per role and per day how many of the
// crew can, no names; on, also the names, with per shift whether they can, and he can point one out as a preference.
// A zzp'er only with his name when he consented himself. It works at once, with a toast and no dialog.
import { useState } from "react";
import "~/core/i18n/crewAsk";
import { useText } from "~/core/i18n/useText";
import { Switch, useToast } from "~/core/ui";
import { setCrewVisible, type SupplierRow } from "~/modules/crew/crewAgreements";

export interface CrewVisibleSwitchProps {
  row: SupplierRow;
  /** Crew leveren aan and the subscription runs. */
  open: boolean;
  onChanged: () => void;
}

export function CrewVisibleSwitch({ row, open, onChanged }: CrewVisibleSwitchProps) {
  const text = useText();
  const toast = useToast();
  const [on, setOn] = useState(row.crewVisible === true);
  const [busy, setBusy] = useState(false);
  const name = row.name;
  const crew = row.crew;

  async function change(next: boolean) {
    if (busy) return;
    setBusy(true);
    setOn(next);
    const result = await setCrewVisible(row.id, next);
    setBusy(false);
    if (!result.ok) {
      setOn(!next);
      return toast.problem(text("crewAsk.visible.failed"));
    }
    toast.confirm(text(next ? "crewAsk.visible.turnedOn" : "crewAsk.visible.turnedOff", { name }));
    onChanged();
  }

  return (
    <div data-crew-visible={on ? "on" : "off"} className="flex flex-col gap-2 rounded-md border border-border-subtle p-3">
      {open ? (
        <Switch name={`crew-visible-${row.id}`} checked={on} onChange={(v) => void change(v)} label={text("crewAsk.visible.label")} />
      ) : (
        <span className="text-[14px] leading-[22px] font-medium">{text("crewAsk.visible.label")}</span>
      )}
      <p className="m-0 text-[13px] leading-5 text-text-secondary">{text(on ? "crewAsk.visible.on" : "crewAsk.visible.off", { name })}</p>
      {!open && <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("crewAsk.visible.supplyOff")}</p>}
      {crew && crew.size === 0 && <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("crewAsk.visible.noCrew", { name })}</p>}
      {crew && crew.workers > 0 && (
        <p className="m-0 text-[13px] leading-5 text-text-secondary">
          {text("crewAsk.visible.workers")} {text("crewAsk.visible.workers.count", { count: crew.shared, total: crew.workers })}
        </p>
      )}
      <p className="m-0 text-[13px] leading-5 text-text-muted">{text("crewAsk.visible.never")}</p>
    </div>
  );
}
