// Persoon inhuren (E6) as a panel over J12 (J12 4, ARCHITECTUUR 3.109): the zzp'er from the crew and the chosen slots
// are given; HireForms of the projects module in the stand of a chain. On a phone the same form is its own page,
// CrewRequestHirePage on /aanvragen/:id/inhuren.
import "~/core/i18n/hire";
import { useText } from "~/core/i18n/useText";
import { Button, Modal } from "~/core/ui";
import { CrewRequestHire } from "~/modules/projects";

export interface CrewHire {
  slotIds: string[];
  crewMemberId: string;
  /** The draft of a try that stopped on a last shift: the retry sends it. */
  draftId?: string;
}

export function CrewHirePanel({
  requestId,
  hire,
  onClose,
  onSent,
  onLastShift,
}: {
  requestId: string;
  hire: CrewHire | null;
  onClose: () => void;
  onSent: () => void;
  onLastShift: (bookingIds: string[], draftId: string) => void;
}) {
  const text = useText();
  if (!hire) return null;
  return (
    <Modal
      open
      onClose={onClose}
      title={text("hire.title")}
      wide
      footer={
        <Button variant="secondary" onClick={onClose}>
          {text("common.cancel")}
        </Button>
      }
    >
      <div data-crew-hire-panel="">
        <CrewRequestHire
          requestId={requestId}
          slotIds={hire.slotIds}
          crewMemberId={hire.crewMemberId}
          draftId={hire.draftId ?? null}
          onSent={onSent}
          onLastShift={onLastShift}
        />
      </div>
    </Modal>
  );
}
