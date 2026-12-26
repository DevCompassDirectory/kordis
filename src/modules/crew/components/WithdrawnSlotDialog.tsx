// Bekijk plek (J12 2 and 4, ARCHITECTUUR 3.109): the company withdrew a slot with a zzp'er on it. Kordis does not
// cancel his job by itself: the supplier is his opdrachtgever. He takes the shift off the job (unassign-crew-slot,
// shift_removed to the zzp'er), or, when it is his last shift, cancels the job (CancelJobDialog).
import "~/core/i18n/crewSupply";
import { useText } from "~/core/i18n/useText";
import { Button, Modal } from "~/core/ui";

export interface WithdrawnSlot {
  slotId: string;
  bookingId: string;
  name: string;
  /** No other slot of the request points at his job. */
  last: boolean;
}

export function WithdrawnSlotDialog({
  slot,
  orgName,
  busy,
  onRemove,
  onCancelJob,
  onClose,
}: {
  slot: WithdrawnSlot | null;
  orgName: string;
  busy: boolean;
  onRemove: (slot: WithdrawnSlot) => void;
  onCancelJob: (slot: WithdrawnSlot) => void;
  onClose: () => void;
}) {
  const text = useText();
  if (!slot) return null;
  return (
    <Modal
      open
      onClose={onClose}
      title={text("crewRequests.cancelled.title", { orgName })}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            {text("common.cancel")}
          </Button>
          {slot.last ? (
            <Button variant="danger" onClick={() => onCancelJob(slot)}>
              {text("crewRequests.cancelled.cancelJob")}
            </Button>
          ) : (
            <Button variant="primary" loading={busy} onClick={() => onRemove(slot)}>
              {text("crewRequests.cancelled.removeShift")}
            </Button>
          )}
        </>
      }
    >
      <p data-withdrawn-slot={slot.slotId} className="m-0 text-[15px] leading-6">
        {text("crewRequests.cancelled.body", { name: slot.name })}
      </p>
    </Modal>
  );
}
