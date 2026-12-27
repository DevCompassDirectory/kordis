// Aantal aanpassen bij een leverancier (J16 5, U.9): per line of the request how many places. More are asked in the
// same request (add-crew-slots); fewer close open places without a name (withdraw-crew-slot), never below the places
// that have a name. The supplier hears it.
import "~/core/i18n/ask";
import { useState } from "react";
import { errorText } from "~/core/data/functionError";
import { useText } from "~/core/i18n/useText";
import { Button, Field, Modal, NumberInput, useToast } from "~/core/ui";
import { addAskPlaces, type AskSupplier, LINE_MAX, type Place, withdrawAskSlot } from "~/modules/asks/asks";

export interface SupplierCountDialogProps {
  supplier: AskSupplier;
  placeOf: (shiftId: string, roleId: string) => Place | undefined;
  onClose: () => void;
  onDone: () => void;
}

export function SupplierCountDialog({ supplier, placeOf, onClose, onDone }: SupplierCountDialogProps) {
  const text = useText();
  const toast = useToast();
  const lines = (supplier.counts ?? [])
    .filter((c) => c.total > 0 || c.unavailable > 0)
    .sort((a, b) => ((placeOf(a.shiftId, a.roleId)?.startsAt ?? "") < (placeOf(b.shiftId, b.roleId)?.startsAt ?? "") ? -1 : 1));
  const key = (c: { shiftId: string; roleId: string }) => `${c.shiftId}|${c.roleId}`;
  const [counts, setCounts] = useState<Record<string, number>>(() => Object.fromEntries(lines.map((c) => [key(c), c.total])));
  const [failure, setFailure] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const changed = lines.some((c) => (counts[key(c)] ?? c.total) !== c.total);
  const save = async () => {
    if (!supplier.requestId) return;
    setBusy(true);
    setFailure(null);
    const more = lines.flatMap((c) => {
      const extra = (counts[key(c)] ?? c.total) - c.total;
      return extra > 0 ? [{ shiftId: c.shiftId, roleId: c.roleId, count: extra }] : [];
    });
    const fewer = lines.flatMap((c) => {
      const drop = c.total - (counts[key(c)] ?? c.total);
      return drop > 0 ? c.openAssignments.slice(0, drop) : [];
    });
    const results = [
      ...(more.length > 0 ? [await addAskPlaces(supplier.requestId, more)] : []),
      ...(await Promise.all(fewer.map((id) => withdrawAskSlot(id)))),
    ];
    setBusy(false);
    const failed = results.find((r) => !r.ok);
    if (failed && !failed.ok) {
      const e = errorText(failed.error);
      setFailure(text(e.key, e.values));
      return;
    }
    toast.confirm(text("ask.count.done", { supplier: supplier.name }));
    onDone();
  };
  return (
    <Modal
      open
      onClose={onClose}
      title={text("ask.count.title", { supplier: supplier.name })}
      footer={
        <div className="flex w-full flex-wrap items-center justify-between gap-3">
          {failure ? <span role="alert" className="text-[13px] leading-5 text-alert-fg">{failure}</span> : <span />}
          <Button variant="primary" disabled={busy || !changed} onClick={() => void save()}>{text("ask.count.save")}</Button>
        </div>
      }
    >
      <div className="flex flex-col gap-4">
        <p className="m-0 text-[14px] leading-[22px] text-text-secondary">{text("ask.count.lead", { supplier: supplier.name })}</p>
        <ul className="m-0 flex list-none flex-col divide-y divide-border-subtle rounded-lg border border-border-subtle p-0">
          {lines.map((c) => {
            const place = placeOf(c.shiftId, c.roleId);
            const min = c.total - c.openAssignments.length;
            const max = Math.min(LINE_MAX, c.total + Math.max(0, place?.open ?? 0));
            const value = counts[key(c)] ?? c.total;
            return (
              <li key={key(c)} data-count-line={key(c)} className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 px-3 py-3">
                <span className="flex min-w-0 flex-col">
                  <span className="text-[14px] leading-5 font-medium">{place?.roleName ?? ""}</span>
                  <span className="text-[13px] leading-5 text-text-secondary">{place?.whenLabel ?? ""}</span>
                  <span className="text-[13px] leading-5 text-text-secondary tabular-nums">{text("ask.count.named", { count: c.filled })}</span>
                </span>
                <span className="w-40">
                  <Field
                    label={text("ask.crew.count", { supplier: supplier.name })}
                    error={value < min ? text("ask.count.min", { min }) : undefined}
                  >
                    <NumberInput
                      name={`count-${key(c)}`}
                      value={value}
                      min={min}
                      max={max}
                      onChange={(v) => setCounts((all) => ({ ...all, [key(c)]: Math.max(min, Math.min(max, v ?? min)) }))}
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
