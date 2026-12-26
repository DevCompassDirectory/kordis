import "~/core/i18n/signing";
import { useState } from "react";
import { useText } from "~/core/i18n/useText";
import { Button, Field, InlineNotice, Modal, Textarea } from "~/core/ui";

/** Ik teken niet (D3 4): with a reason that may stay empty. Whoever asked hears it; the request stays open. */
export function DeclineDialog({
  orgName,
  onClose,
  onDecline,
}: {
  orgName: string;
  onClose: () => void;
  onDecline: (reason: string) => Promise<boolean>;
}) {
  const text = useText();
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function submit() {
    setBusy(true);
    setFailed(false);
    const ok = await onDecline(reason);
    setBusy(false);
    if (!ok) setFailed(true);
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={text("sign.decline.title")}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {text("common.cancel")}
          </Button>
          <Button variant="danger" loading={busy} onClick={() => void submit()}>
            {text("sign.decline")}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <p className="m-0 text-[14px] leading-[22px]">
          {text("sign.decline.body", { orgName })}
        </p>
        {/* The label says the reason may stay empty (optioneel); no hint repeats it. */}
        <Field label={text("sign.decline.reason")} optional>
          <Textarea
            name="decline-reason"
            value={reason}
            onChange={setReason}
            rows={3}
          />
        </Field>
        {failed && (
          <div role="alert">
            <InlineNotice
              variant="alert"
              title={text("common.error.generic")}
            />
          </div>
        )}
      </div>
    </Modal>
  );
}
