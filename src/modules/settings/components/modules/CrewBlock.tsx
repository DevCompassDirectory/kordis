// Crew leveren (H4 10, ARCHITECTUUR 3.107): no module but the flag can_supply_crew, on and off through
// set_crew_supply, for the owner. Aanzetten asks for no new acceptance: the processing agreement already holds.
// Uitzetten is refused while a request is open or someone of your crew is on a shift still to come. A sole trader
// first needs Zelf mensen inhuren, with the button that opens its confirmation; after cancelling everything stays
// readable and there is no button. A row of the card Wat je hebt while it is on, of Wat je kunt aanzetten while it
// is off: the title and the state on the left, the button on the right (KORDIS-DESIGN 11.9).
import { useState } from "react";
import {
  type CrewSupplyOutcome,
  type Plan,
  planOpen,
  setCrewSupply,
} from "~/core/auth/hiring";
import "~/core/i18n/settings";
import { useText } from "~/core/i18n/useText";
import { SettingsBlock } from "~/core/patterns";
import { Button, InlineNotice, Modal, useToast } from "~/core/ui";

interface Props {
  orgId: string;
  plan: Plan;
  onChanged: () => void;
  /** For a sole trader: opens the confirmation of Zelf mensen inhuren (H4 10). */
  onEnableHiring?: () => void;
  /**
   * Turned off just now. The block moves to the other card then, so the page can hold it; without these the
   * block holds it itself.
   */
  turnedOff?: boolean;
  onTurnedOff?: (off: boolean) => void;
}

export function CrewBlock({
  orgId,
  plan,
  onChanged,
  onEnableHiring,
  turnedOff: heldOff,
  onTurnedOff,
}: Props) {
  const text = useText();
  const toast = useToast();
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [answer, setAnswer] = useState<CrewSupplyOutcome | null>(null);
  const [ownOff, setOwnOff] = useState(false);
  const turnedOff = heldOff ?? ownOff;
  const setTurnedOff = onTurnedOff ?? setOwnOff;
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
      toast.confirm(
        text(
          on ? "settings.modules.crew.done" : "settings.modules.crew.disabled",
        ),
      );
      onChanged();
      return;
    }
    setAnswer(result);
    if (result === "not_found" || result === "failed")
      toast.problem(text("common.error.generic"));
    if (result !== "conflict") setAsking(false);
  }

  const title = text("settings.modules.crew.title");
  const note = (
    key:
      | "settings.modules.crew.off"
      | "settings.modules.crew.closed"
      | "settings.modules.crew.on",
  ) => (
    <p className="m-0 text-[13px] leading-5 text-text-secondary">{text(key)}</p>
  );

  if (needsHiring) {
    return (
      <SettingsBlock
        title={title}
        description={text("settings.modules.crew.body")}
      >
        <div data-crew-block="needs-hiring">
          <InlineNotice
            title={text("settings.modules.crew.needsHiring")}
            action={
              onEnableHiring && (
                <Button size="sm" variant="secondary" onClick={onEnableHiring}>
                  {text("settings.modules.crew.needsHiring.action")}
                </Button>
              )
            }
          />
        </div>
      </SettingsBlock>
    );
  }

  if (plan.canSupplyCrew) {
    return (
      <SettingsBlock
        title={title}
        description={text("settings.modules.crew.done")}
        control={
          <Button
            variant="secondary"
            loading={busy}
            onClick={() => void change(false)}
          >
            {text("settings.modules.crew.disable")}
          </Button>
        }
      >
        <div data-crew-block="on" className="flex flex-col gap-1">
          {note(
            closed
              ? "settings.modules.crew.closed"
              : "settings.modules.crew.on",
          )}
          {answer === "conflict" ? (
            <p
              role="status"
              className="m-0 text-[13px] leading-5 text-text-secondary"
            >
              {text("settings.modules.crew.disable.blocked")}
            </p>
          ) : (
            <p className="m-0 text-[13px] leading-5 text-text-secondary">
              {text("settings.modules.crew.disable.note")}
            </p>
          )}
        </div>
      </SettingsBlock>
    );
  }

  return (
    <SettingsBlock
      title={title}
      description={text(
        turnedOff
          ? "settings.modules.crew.disabled"
          : "settings.modules.crew.body",
      )}
      control={
        // The confirmation stays inside the block, so the line under the block stays where it is.
        closed ? undefined : (
          <>
            <Button variant="secondary" onClick={() => setAsking(true)}>
              {text("settings.modules.crew.enable")}
            </Button>
            <Modal
              open={asking}
              onClose={() => setAsking(false)}
              title={text("settings.modules.crew.confirm.title")}
              footer={
                <>
                  <Button onClick={() => setAsking(false)}>
                    {text("common.cancel")}
                  </Button>
                  <Button
                    variant="primary"
                    loading={busy}
                    onClick={() => void change(true)}
                  >
                    {text("settings.modules.crew.enable")}
                  </Button>
                </>
              }
            >
              <div className="flex flex-col gap-4">
                <p className="m-0 text-[14px] leading-[22px]">
                  {text("settings.modules.crew.confirm.body")}
                </p>
                <p className="m-0 text-[13px] leading-5 text-text-secondary">
                  {text("settings.modules.crew.confirm.noTerms")}
                </p>
              </div>
            </Modal>
          </>
        )
      }
    >
      {(turnedOff || closed) && (
        <div data-crew-block="off" className="flex flex-col gap-1">
          {turnedOff && note("settings.modules.crew.off")}
          {closed && note("settings.modules.crew.closed")}
        </div>
      )}
    </SettingsBlock>
  );
}
