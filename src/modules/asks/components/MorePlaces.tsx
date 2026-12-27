// Plekken bijvragen (J16 6): the places chosen at Open plekken go into the running request of a supplier, with a number
// per line as when sending, at most 100 per line. The supplier gets a notification and a mail, and sees them in the
// same request (add-crew-slots).
import "~/core/i18n/ask";
import { useState } from "react";
import { errorText } from "~/core/data/functionError";
import { useText } from "~/core/i18n/useText";
import { Button, Field, Modal, NumberInput, useToast } from "~/core/ui";
import { addAskPlaces, type AskSupplier, LINE_MAX, type Place } from "~/modules/asks/asks";

export interface MorePlacesProps {
  supplier: AskSupplier;
  /** The places chosen at Open plekken. */
  places: Place[];
  onClose: () => void;
  onDone: () => void;
}

export function MorePlaces({ supplier, places, onClose, onDone }: MorePlacesProps) {
  const text = useText();
  const toast = useToast();
  const [counts, setCounts] = useState<Record<string, number>>(() =>
    Object.fromEntries(places.map((p) => [p.key, Math.min(LINE_MAX, p.open)])),
  );
  const [failure, setFailure] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const send = async () => {
    if (!supplier.requestId) return;
    setBusy(true);
    setFailure(null);
    const result = await addAskPlaces(
      supplier.requestId,
      places.filter((p) => (counts[p.key] ?? 0) > 0).map((p) => ({ shiftId: p.shiftId, roleId: p.roleId, count: counts[p.key] ?? 0 })),
    );
    setBusy(false);
    if (!result.ok) {
      const e = errorText(result.error);
      setFailure(text(e.key, e.values));
      return;
    }
    toast.confirm(text("ask.more.done", { supplier: supplier.name }));
    onDone();
  };
  return (
    <Modal
      open
      onClose={onClose}
      title={text("ask.more.title", { supplier: supplier.name })}
      footer={
        <div className="flex w-full flex-wrap items-center justify-between gap-3">
          {failure ? <span role="alert" className="text-[13px] leading-5 text-alert-fg">{failure}</span> : <span />}
          <Button
            variant="primary"
            disabled={busy || places.every((p) => (counts[p.key] ?? 0) === 0)}
            onClick={() => void send()}
          >
            {text("ask.more.send")}
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-4">
        <p className="m-0 text-[14px] leading-[22px] text-text-secondary">{text("ask.more.lead", { supplier: supplier.name })}</p>
        <ul className="m-0 flex list-none flex-col divide-y divide-border-subtle rounded-lg border border-border-subtle p-0">
          {places.map((p) => {
            const max = Math.min(LINE_MAX, p.open);
            return (
              <li key={p.key} data-more-place={p.key} className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 px-3 py-3">
                <span className="flex min-w-0 flex-col">
                  <span className="text-[14px] leading-5 font-medium">{p.roleName}</span>
                  <span className="text-[13px] leading-5 text-text-secondary">{p.whenLabel}</span>
                </span>
                <span className="w-40">
                  <Field label={text("ask.crew.count", { supplier: supplier.name })} hint={text("ask.crew.count.hint", { max })}>
                    <NumberInput
                      name={`more-${p.key}`}
                      value={counts[p.key] ?? 0}
                      min={0}
                      max={max}
                      onChange={(value) => setCounts((c) => ({ ...c, [p.key]: Math.max(0, Math.min(max, value ?? 0)) }))}
                    />
                  </Field>
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </Modal>
  );
}
