// Een afspraak beeindigen (J10 4): from a day, today or later and within the period. Requests sent before it keep
// their price. The other side gets a notification without a price.
import { useState } from "react";
import "~/core/i18n/crew";
import { formatDay, today } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import {
  Button,
  DateInput,
  Field,
  InlineNotice,
  Modal,
  useToast,
} from "~/core/ui";
import {
  type AgreementDetail,
  crewFailure,
  endCrewAgreement,
} from "~/modules/crew/crewAgreements";

export function EndAgreementDialog({
  agreement,
  open,
  onClose,
  onEnded,
}: {
  agreement: AgreementDetail;
  open: boolean;
  onClose: () => void;
  onEnded: () => void;
}) {
  const text = useText();
  const toast = useToast();
  const day = today();
  const [from, setFrom] = useState<string | null>(null);
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);
  const bad = from === null || from < day || from > agreement.validUntil;

  function close() {
    setFrom(null);
    setTried(false);
    setFailed(null);
    onClose();
  }

  async function confirm() {
    setTried(true);
    if (bad) return;
    setBusy(true);
    const result = await endCrewAgreement(agreement.id, from!);
    setBusy(false);
    if (!result.ok) return setFailed(text(crewFailure(result.error)));
    toast.confirm(text("crewAgreements.end.done", { date: formatDay(from!) }));
    close();
    onEnded();
  }

  return (
    <Modal
      open={open}
      onClose={() => {
        if (!busy) close();
      }}
      title={text("crewAgreements.end.title", { name: agreement.otherName })}
      footer={
        <>
          <Button onClick={close} disabled={busy}>
            {text("common.cancel")}
          </Button>
          <Button
            variant="danger"
            loading={busy}
            onClick={() => void confirm()}
          >
            {text("crewAgreements.end.confirm")}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <p className="m-0 text-[14px] leading-[22px]">
          {text("crewAgreements.end.body")}
        </p>
        {/* A date is narrow: half the dialog from 640px, on the grid of the fields (redesign rule 12). */}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label={text("crewAgreements.end.date")}
            error={
              tried && bad ? text("crewAgreements.end.date.error") : undefined
            }
          >
            <DateInput
              name="end-from"
              value={from}
              min={day}
              max={agreement.validUntil}
              onChange={setFrom}
            />
          </Field>
        </div>
        {failed && (
          <div role="alert">
            <InlineNotice variant="alert" title={failed} />
          </div>
        )}
      </div>
    </Modal>
  );
}
