// De voorkeur op een open plek (J12 5, U.6): the name the company pointed out, whether he can on the shift, still is in
// the crew and still shares, with Bevestigen and Iemand anders. A preference is a question, not a name on the place:
// the supplier chooses whom he supplies.
import "~/core/i18n/crewAsk";
import { useText } from "~/core/i18n/useText";
import { Button } from "~/core/ui";
import type { Preferred } from "~/modules/crew/crewRequests";

export interface PreferredSlotProps {
  orgName: string;
  preferred: Preferred;
  /** The place can still be filled: the inquiry is open and the shift has not started. */
  canFill: boolean;
  onConfirm: () => void;
  onOther: () => void;
}

export function PreferredSlot({ orgName, preferred, canFill, onConfirm, onOther }: PreferredSlotProps) {
  const text = useText();
  const name = preferred.name;
  const line = !preferred.inCrew
    ? text("crewAsk.preferred.left", { name })
    : preferred.answer === "busy"
      ? text("crewAsk.preferred.busy", { name })
      : preferred.answer === "unknown"
        ? text("crewAsk.preferred.unknown", { name })
        : null;
  return (
    <div data-preferred={preferred.crewMemberId} data-preferred-answer={preferred.answer} className="flex flex-col gap-1.5 rounded-md bg-surface-sunken px-3 py-2.5">
      <span className="text-[14px] leading-[22px] font-medium">{text("crewAsk.preferred.label", { orgName, name })}</span>
      <span className="text-[13px] leading-5 text-text-secondary">{text("crewAsk.preferred.note", { orgName, name })}</span>
      {line && <span className="text-[13px] leading-5 text-text-secondary">{line}</span>}
      {preferred.inCrew && !preferred.shared && <span className="text-[13px] leading-5 text-text-secondary">{text("crewAsk.preferred.notShared", { name })}</span>}
      {canFill && (
        <div className="flex flex-wrap gap-2 pt-1">
          {preferred.inCrew && (
            <Button variant="primary" size="sm" onClick={onConfirm}>
              {text("crewAsk.preferred.confirm")}
            </Button>
          )}
          <Button variant="secondary" size="sm" onClick={onOther}>
            {text("crewAsk.preferred.other")}
          </Button>
        </div>
      )}
    </div>
  );
}
