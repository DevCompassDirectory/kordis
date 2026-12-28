// Plekken erbij (J16 5, U.9): open places of the project that are not in this inquiry yet, with how many, and which of
// its zzp'ers you ask for them. They get a mail with only the new shifts (add-ask-places). A supplier gets more
// places with Plekken bijvragen.
import "~/core/i18n/ask";
import { useState } from "react";
import { errorText } from "~/core/data/functionError";
import { useText } from "~/core/i18n/useText";
import { Button, Checkbox, Field, Modal, NumberInput, useToast } from "~/core/ui";
import { addAskLines, LINE_MAX, type Place, type ProjectAsk } from "~/modules/asks/asks";

export interface AddLinesDialogProps {
  ask: ProjectAsk;
  /** The open places of the project. */
  places: Place[];
  onClose: () => void;
  onDone: () => void;
}

export function AddLinesDialog({ ask, places, onClose, onDone }: AddLinesDialogProps) {
  const text = useText();
  const toast = useToast();
  const free = places.filter((p) => !ask.items.some((it) => it.shiftId === p.shiftId && it.roleId === p.roleId));
  const [chosen, setChosen] = useState<Record<string, number>>({});
  const recipients = ask.recipients.filter((r) => r.state !== "lapsed");
  const [who, setWho] = useState<Set<string>>(() => new Set(recipients.map((r) => r.recipientId)));
  const [failure, setFailure] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const keys = Object.keys(chosen);
  const send = async () => {
    if (keys.length === 0) {
      setFailure(text("ask.addPlaces.empty"));
      return;
    }
    setBusy(true);
    setFailure(null);
    const items = free.filter((p) => chosen[p.key]).map((p) => ({ shiftId: p.shiftId, roleId: p.roleId, slotCount: chosen[p.key] ?? 1 }));
    const result = await addAskLines(ask.id, items, [...who]);
    setBusy(false);
    if (!result.ok) {
      const e = errorText(result.error);
      setFailure(text(e.key, e.values));
      return;
    }
    toast.confirm(text("ask.addPlaces.done"));
    onDone();
  };
  return (
    <Modal
      open
      onClose={onClose}
      title={text("ask.addPlaces.title")}
      footer={
        <div className="flex w-full flex-wrap items-center justify-between gap-3">
          {failure ? <span role="alert" className="text-[13px] leading-5 text-alert-fg">{failure}</span> : <span />}
          {free.length === 0 ? (
            <Button onClick={onClose}>{text("common.close")}</Button>
          ) : (
            <Button variant="primary" loading={busy} onClick={() => void send()}>{text("ask.addPlaces.send")}</Button>
          )}
        </div>
      }
    >
      <div className="flex flex-col gap-4">
        <p className="m-0 text-[14px] leading-[22px] text-text-secondary">{text("ask.addPlaces.lead")}</p>
        {free.length === 0 ? (
          <p className="m-0 text-[14px] leading-[22px] text-text-secondary">{text("ask.addPlaces.none")}</p>
        ) : (
          <>
            <h3 className="m-0 text-[14px] leading-5 font-semibold">{text("ask.addPlaces.places")}</h3>
            <ul className="m-0 flex list-none flex-col divide-y divide-border-subtle rounded-lg border border-border-subtle p-0">
              {free.map((p) => {
                const max = Math.min(LINE_MAX, p.open);
                const on = chosen[p.key] !== undefined;
                return (
                  <li key={p.key} data-add-line={p.key} className="flex min-h-12 flex-wrap items-end justify-between gap-x-6 gap-y-2 px-3 py-2">
                    <Checkbox
                      name={`add-${p.key}`}
                      checked={on}
                      onChange={(value) =>
                        setChosen((current) => {
                          const next = { ...current };
                          if (value) next[p.key] = max;
                          else delete next[p.key];
                          return next;
                        })
                      }
                    >
                      <span className="flex min-w-0 flex-col">
                        <span className="text-[14px] leading-5 font-medium">{p.roleName}</span>
                        <span className="text-[13px] leading-5 text-text-secondary">{p.whenLabel}</span>
                      </span>
                    </Checkbox>
                    {on && (
                      <span className="w-32">
                        <Field label={text("ask.addPlaces.count")} hint={text("ask.crew.count.hint", { max })}>
                          <NumberInput
                            name={`add-count-${p.key}`}
                            value={chosen[p.key] ?? max}
                            min={1}
                            max={max}
                            onChange={(v) => setChosen((c) => ({ ...c, [p.key]: Math.max(1, Math.min(max, v ?? 1)) }))}
                          />
                        </Field>
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
            {recipients.length > 0 && (
              <>
                <h3 className="m-0 text-[14px] leading-5 font-semibold">{text("ask.addPlaces.who")}</h3>
                <ul className="m-0 flex list-none flex-col gap-2 p-0">
                  {recipients.map((r) => (
                    <li key={r.recipientId}>
                      <Checkbox
                        name={`add-who-${r.recipientId}`}
                        checked={who.has(r.recipientId)}
                        onChange={(value) =>
                          setWho((current) => {
                            const next = new Set(current);
                            if (value) next.add(r.recipientId);
                            else next.delete(r.recipientId);
                            return next;
                          })
                        }
                      >
                        {r.name}
                      </Checkbox>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </>
        )}
      </div>
    </Modal>
  );
}
