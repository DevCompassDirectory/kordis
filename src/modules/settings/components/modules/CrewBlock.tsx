// Crew leveren (H4 10, ARCHITECTUUR 3.107): no module but the flag can_supply_crew, on and off through
// set_crew_supply, for the owner. Aanzetten asks for no new acceptance: the processing agreement already holds.
// Uitzetten is refused while a request is open or someone of your crew is on a shift still to come. A sole trader
// first needs Zelf mensen inhuren, with the button that opens its confirmation; after cancelling everything stays
// readable and there is no button.
import { useState } from "react";
import { type CrewSupplyOutcome, type Plan, planOpen, setCrewSupply } from "~/core/auth/hiring";
import "~/core/i18n/settings";
import { useText } from "~/core/i18n/useText";
import { Button, InlineNotice, Modal, useToast } from "~/core/ui";

interface Props {
  orgId: string;
  plan: Plan;
  onChanged: () => void;
  /** For a sole trader: opens the confirmation of Zelf mensen inhuren (H4 10). */
  onEnableHiring?: () => void;
}

export function CrewBlock({ orgId, plan, onChanged, onEnableHiring }: Props) {
  const text = useText();
  const toast = useToast();
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [answer, setAnswer] = useState<CrewSupplyOutcome | null>(null);
  const [turnedOff, setTurnedOff] = useState(false);
  const needsHiring = !plan.canHostProjects || answer === "needs_hiring";
  const closed = !planOpen(plan) || answer === "closed";

  async function change(on: boolean) {
    setBusy(true);
    setAnswer(null);
    const result = await setCrewSupply(orgId, on);
    setBusy(false);
    if (result === "ok") {
      setAsking(false);
      setTurnedOff(!on);
      toast.confirm(text(on ? "settings.modules.crew.done" : "settings.modules.crew.disabled"));
      onChanged();
      return;
    }
    setAnswer(result);
    if (result === "not_found" || result === "failed") toast.problem(text("common.error.generic"));
    if (result !== "conflict") setAsking(false);
  }

  const title = <h3 className="m-0 text-[15px] leading-[22px] font-medium">{text("settings.modules.crew.title")}</h3>;

  if (needsHiring) {
    return (
      <div data-crew-block="needs-hiring" className="flex flex-col gap-3">
        {title}
        <p className="m-0 max-w-[60ch] text-[15px] leading-6">{text("settings.modules.crew.body")}</p>
        <InlineNotice title={text("settings.modules.crew.needsHiring")} />
        {onEnableHiring && (
          <Button variant="secondary" className="self-start" onClick={onEnableHiring}>
            {text("settings.modules.crew.needsHiring.action")}
          </Button>
        )}
      </div>
    );
  }

  if (plan.canSupplyCrew) {
    return (
      <div data-crew-block="on" className="flex flex-col gap-3">
        {title}
        <p className="m-0 text-[15px] leading-6 font-medium">{text("settings.modules.crew.done")}</p>
        {closed ? (
          <p className="m-0 text-[15px] leading-6">{text("settings.modules.crew.closed")}</p>
        ) : (
          <p className="m-0 text-[15px] leading-6">{text("settings.modules.crew.on")}</p>
        )}
        {answer === "conflict" ? (
          <p role="status" className="m-0 text-[14px] leading-[22px] text-text-secondary">
            {text("settings.modules.crew.disable.blocked")}
          </p>
        ) : (
          <p className="m-0 text-[14px] leading-[22px] text-text-secondary">{text("settings.modules.crew.disable.note")}</p>
        )}
        <Button variant="secondary" className="self-start" loading={busy} onClick={() => void change(false)}>
          {text("settings.modules.crew.disable")}
        </Button>
      </div>
    );
  }

  return (
    <div data-crew-block="off" className="flex flex-col gap-3">
      {title}
      {turnedOff ? (
        <>
          <p className="m-0 text-[15px] leading-6 font-medium">{text("settings.modules.crew.disabled")}</p>
          <p className="m-0 text-[15px] leading-6">{text("settings.modules.crew.off")}</p>
        </>
      ) : (
        <p className="m-0 max-w-[60ch] text-[15px] leading-6">{text("settings.modules.crew.body")}</p>
      )}
      {closed ? (
        <p className="m-0 text-[15px] leading-6">{text("settings.modules.crew.closed")}</p>
      ) : (
        <Button variant="primary" className="self-start" onClick={() => setAsking(true)}>
          {text("settings.modules.crew.enable")}
        </Button>
      )}
      <Modal open={asking} onClose={() => setAsking(false)} title={text("settings.modules.crew.confirm.title")}>
        <div className="flex flex-col gap-4">
          <p className="m-0 text-[15px] leading-6">{text("settings.modules.crew.confirm.body")}</p>
          <p className="m-0 text-[14px] leading-[22px] text-text-secondary">{text("settings.modules.crew.confirm.noTerms")}</p>
          <div className="flex gap-2">
            <Button variant="primary" loading={busy} onClick={() => void change(true)}>
              {text("settings.modules.crew.enable")}
            </Button>
            <Button variant="ghost" onClick={() => setAsking(false)}>
              {text("common.cancel")}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
