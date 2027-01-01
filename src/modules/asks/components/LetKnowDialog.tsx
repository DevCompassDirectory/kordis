// Laten weten and Dit keer niet (J2 5, U.9e): who was not chosen hears that it does not go through this time. Laten
// weten names everyone it goes to, each with a box that is on, so the planner can keep someone; Dit keer niet is one
// line. A zzp'er gets a melding and a mail and his shifts are free again; for a name of a supplier the place lapses in
// his request and the supplier hears it. One that fails does not stop the others.
import { useState } from "react";
import "~/core/i18n/ask";
import { useText } from "~/core/i18n/useText";
import { Button, Checkbox, Modal, useToast } from "~/core/ui";
import { type CanEntry, canKey, letKnow, type RunOutcome } from "~/modules/asks/approve";
import { RunFailures } from "./RunFailures";

export interface LetKnowDialogProps {
  projectId: string;
  /** one: Dit keer niet for one line; many: Laten weten, with a box per person. Empty entries close. */
  mode: "one" | "many";
  entries: CanEntry[];
  /** The day and shift of an entry, such as zo 03-01. */
  dayOf: (entry: CanEntry) => string;
  onClose: () => void;
  onDone: () => void;
}

export function LetKnowDialog({ projectId, mode, entries, dayOf, onClose, onDone }: LetKnowDialogProps) {
  const text = useText();
  const toast = useToast();
  const [off, setOff] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const [outcome, setOutcome] = useState<RunOutcome | null>(null);
  const first = entries[0];
  const chosen = mode === "one" ? entries : entries.filter((e) => !off.has(canKey(e)));
  const close = () => {
    if (busy) return;
    setOff(new Set());
    setOutcome(null);
    onClose();
  };
  const submit = async () => {
    setBusy(true);
    const result = await letKnow(projectId, chosen);
    setBusy(false);
    onDone();
    if (result.failed.length === 0) {
      toast.confirm(mode === "one" ? text("ask.approve.notThisTime.done", { name: first?.name ?? "" }) : text("ask.letKnow.done", { count: result.done }));
      setOff(new Set());
      setOutcome(null);
      onClose();
    } else setOutcome(result);
  };
  const title = mode === "one" ? text("ask.approve.notThisTime.title", { name: first?.name ?? "" }) : text("ask.letKnow.title");
  const body =
    mode === "many"
      ? text("ask.letKnow.body")
      : first?.kind === "crew"
        ? text("ask.approve.notThisTime.crewBody", { name: first.name, supplier: first.supplierName })
        : text("ask.approve.notThisTime.body", { name: first?.name ?? "" });
  return (
    <Modal
      open={entries.length > 0}
      onClose={close}
      title={title}
      footer={
        outcome ? (
          <Button variant="primary" onClick={close}>
            {text("common.close")}
          </Button>
        ) : (
          <>
            <Button onClick={close} disabled={busy}>
              {text("common.cancel")}
            </Button>
            <Button variant={mode === "one" ? "danger" : "primary"} loading={busy} disabled={chosen.length === 0} onClick={() => void submit()}>
              {mode === "one" ? text("ask.approve.notThisTime.confirm") : text("ask.letKnow.confirm")}
            </Button>
          </>
        )
      }
    >
      <div data-let-know={mode} className="flex flex-col gap-4">
        {!outcome && <p className="m-0 text-[14px] leading-[22px]">{body}</p>}
        {!outcome && mode === "many" && (
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {entries.map((e) => {
              const key = canKey(e);
              return (
                <li key={key} data-let-know-entry={key}>
                  <Checkbox
                    name={`let-know-${key}`}
                    checked={!off.has(key)}
                    onChange={(on) =>
                      setOff((current) => {
                        const next = new Set(current);
                        if (on) next.delete(key);
                        else next.add(key);
                        return next;
                      })
                    }
                  >
                    <span className="flex flex-col">
                      <span className="font-medium">{e.name}</span>
                      <span className="text-[13px] leading-5 text-text-secondary">
                        {e.kind === "crew"
                          ? text("ask.letKnow.crew", { day: dayOf(e), supplier: e.supplierName })
                          : text("ask.letKnow.zzp", { day: dayOf(e) })}
                      </span>
                    </span>
                  </Checkbox>
                </li>
              );
            })}
          </ul>
        )}
        {outcome && (
          <div role="alert" className="flex flex-col gap-3">
            {outcome.done > 0 && (
              <p className="m-0 text-[14px] leading-[22px]">{text("ask.letKnow.partly", { done: outcome.done, total: outcome.total })}</p>
            )}
            <RunFailures outcome={outcome} />
          </div>
        )}
      </div>
    </Modal>
  );
}
