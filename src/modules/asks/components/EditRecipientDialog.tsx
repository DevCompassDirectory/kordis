// Aanpassen (J16 5, U.9): which lines of a sent inquiry one zzp'er is asked. A line with his job stays on and cannot
// go; a line he said yes on says so. What goes lapses his answer on it, what comes gets him a mail
// (update-ask-recipient).
import "~/core/i18n/ask";
import { useState } from "react";
import { errorText } from "~/core/data/functionError";
import { useText } from "~/core/i18n/useText";
import { Button, Checkbox, Modal, useToast } from "~/core/ui";
import { type AskRecipient, type Place, type ProjectAsk, updateAskRecipient } from "~/modules/asks/asks";

export interface EditRecipientDialogProps {
  ask: ProjectAsk;
  recipient: AskRecipient;
  /** The place of a line, for its role and day. */
  placeOf: (shiftId: string, roleId: string) => Place | undefined;
  onClose: () => void;
  onDone: () => void;
}

export function EditRecipientDialog({ ask, recipient, placeOf, onClose, onDone }: EditRecipientDialogProps) {
  const text = useText();
  const toast = useToast();
  const lines = ask.items.filter((it) => it.shiftId);
  const [on, setOn] = useState<Set<number>>(() => new Set(lines.filter((it) => !recipient.skip.includes(it.index)).map((it) => it.index)));
  const [failure, setFailure] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const save = async () => {
    if (on.size === 0) {
      setFailure(text("ask.edit.none"));
      return;
    }
    setBusy(true);
    setFailure(null);
    const result = await updateAskRecipient(recipient.recipientId, lines.filter((it) => on.has(it.index)).map((it) => it.id));
    setBusy(false);
    if (!result.ok) {
      if (result.error.reason === "job") setFailure(text("ask.edit.error.job", { name: recipient.name }));
      else {
        const e = errorText(result.error);
        setFailure(text(e.key, e.values));
      }
      return;
    }
    toast.confirm(text(result.data.changed ? "ask.edit.done" : "ask.edit.same", { name: recipient.name }));
    onDone();
  };
  return (
    <Modal
      open
      onClose={onClose}
      title={text("ask.edit.title", { name: recipient.name })}
      footer={
        <div className="flex w-full flex-wrap items-center justify-between gap-3">
          {failure ? <span role="alert" className="text-[13px] leading-5 text-alert-fg">{failure}</span> : <span />}
          <Button variant="primary" disabled={busy} onClick={() => void save()}>{text("ask.edit.save")}</Button>
        </div>
      }
    >
      <div className="flex flex-col gap-4">
        <p className="m-0 text-[14px] leading-[22px] text-text-secondary">{text("ask.edit.lead", { name: recipient.name })}</p>
        <ul className="m-0 flex list-none flex-col divide-y divide-border-subtle rounded-lg border border-border-subtle p-0">
          {lines.map((it) => {
            const place = placeOf(it.shiftId as string, it.roleId);
            const job = recipient.jobs.includes(it.index);
            const label = (
              <span className="flex min-w-0 flex-col">
                <span className="text-[14px] leading-5 font-medium">{place?.roleName ?? ""}</span>
                <span className="text-[13px] leading-5 text-text-secondary">{place?.whenLabel ?? ""}</span>
              </span>
            );
            return (
              <li key={it.id} data-edit-line={it.id} className="flex min-h-12 flex-wrap items-center justify-between gap-x-4 gap-y-1 px-3 py-2">
                {job ? (
                  label
                ) : (
                  <Checkbox
                    name={`edit-${it.id}`}
                    checked={on.has(it.index)}
                    onChange={(value) =>
                      setOn((current) => {
                        const next = new Set(current);
                        if (value) next.add(it.index);
                        else next.delete(it.index);
                        return next;
                      })
                    }
                  >
                    {label}
                  </Checkbox>
                )}
                {(job || recipient.yesLines.includes(it.index)) && (
                  <span className="shrink-0 text-[13px] leading-5 text-text-secondary">
                    {text(job ? "ask.edit.job" : "ask.edit.yes")}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </Modal>
  );
}
