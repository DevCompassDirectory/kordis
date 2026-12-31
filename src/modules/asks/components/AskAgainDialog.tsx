// Opnieuw vragen (U.9, 0132): the shifts where he said Kan niet, or whose yes went (Vervallen, Verlopen), asked again.
// His answer on them lapses, he gets mail.ask.again and answers again. Has the date for the answer passed, a new one
// holds for the whole inquiry (update-ask-recipient).
import "~/core/i18n/ask";
import { useState } from "react";
import { errorText } from "~/core/data/functionError";
import { formatShortDay, today } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { Button, Checkbox, DateInput, Field, Modal, useToast } from "~/core/ui";
import { answerWord, type AskRecipient, type ProjectAsk, shortName, updateAskRecipient } from "~/modules/asks/asks";
import type { PlaceOf } from "./AskParty";

/** The lines he can be asked again for: asked, still to come, and Kan niet, Vervallen or Verlopen. */
export function askAgainLines(ask: ProjectAsk, r: AskRecipient, placeOf: PlaceOf, now = Date.now()) {
  return ask.items.flatMap((it) => {
    const place = it.shiftId && !r.skip.includes(it.index) ? placeOf(it.shiftId, it.roleId) : undefined;
    const word = answerWord(r.answers.find((a) => a.index === it.index));
    return place && new Date(place.startsAt).getTime() > now && (word === "no" || word === "lapsed" || word === "expired")
      ? [{ it, place, word }]
      : [];
  });
}

export interface AskAgainDialogProps {
  ask: ProjectAsk;
  recipient: AskRecipient;
  placeOf: PlaceOf;
  onClose: () => void;
  onDone: () => void;
}

export function AskAgainDialog({ ask, recipient: r, placeOf, onClose, onDone }: AskAgainDialogProps) {
  const text = useText();
  const toast = useToast();
  const name = shortName(r.name);
  const lines = askAgainLines(ask, r, placeOf);
  const [on, setOn] = useState<Set<string>>(() => new Set(lines.map((l) => l.it.id)));
  const passed = !ask.feedbackBy || ask.feedbackBy < today();
  const [feedbackBy, setFeedbackBy] = useState<string | null>(passed ? null : ask.feedbackBy);
  const [failure, setFailure] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const badDay = passed && (!feedbackBy || feedbackBy < today());
  const save = async () => {
    setBusy(true);
    setFailure(null);
    const asked = ask.items.filter((it) => !r.skip.includes(it.index)).map((it) => it.id);
    const result = await updateAskRecipient(r.recipientId, asked, [...on], passed ? feedbackBy : null);
    setBusy(false);
    if (!result.ok) {
      const e = result.error.field === "deadline" ? { key: "ask.send.error.feedbackBy" as const, values: undefined } : errorText(result.error);
      setFailure(text(e.key, e.values));
      return;
    }
    toast.confirm(text("ask.again.done", { name }));
    onDone();
  };
  return (
    <Modal
      open
      onClose={onClose}
      size="list"
      title={text("ask.again.title", { name })}
      footer={
        <>
          <Button onClick={onClose}>{text("common.cancel")}</Button>
          <Button variant="primary" disabled={on.size === 0 || badDay} loading={busy} onClick={() => void save()}>
            {text("ask.again.send")}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-3.5">
        <p className="m-0 text-[13.5px] leading-5 text-text-secondary">{text("ask.again.lead", { name })}</p>
        <ul className="m-0 list-none rounded-lg border border-border-subtle p-0 text-[13.5px] leading-5">
          {lines.map(({ it, place, word }) => {
            const when = [formatShortDay(place.day), place.shiftName].filter(Boolean).join(" · ");
            return (
              <li key={it.id} data-again-line={it.id} className="flex min-h-11 items-center justify-between gap-3 border-b border-border-faint px-3 py-2 last:border-b-0">
                <Checkbox
                  name={`again-${it.id}`}
                  checked={on.has(it.id)}
                  onChange={(value) =>
                    setOn((current) => {
                      const next = new Set(current);
                      if (value) next.add(it.id);
                      else next.delete(it.id);
                      return next;
                    })
                  }
                >
                  <span className="sr-only">{text("ask.again.label", { name, shift: `${when}, ${place.roleName}` })}</span>
                  <span aria-hidden="true">{when}</span>
                </Checkbox>
                <span className="flex-none text-[13px] text-text-secondary">{text(`ask.party.answer.${word}`)}</span>
              </li>
            );
          })}
        </ul>
        {passed && (
          <Field label={text("ask.send.feedbackBy")} hint={text("ask.again.date.hint")} error={feedbackBy && badDay ? text("ask.send.error.feedbackBy") : undefined}>
            <DateInput name="again-feedback-by" value={feedbackBy} min={today()} onChange={setFeedbackBy} />
          </Field>
        )}
        {failure ? (
          <p role="alert" className="m-0 text-[13px] leading-5 text-danger-fg">{failure}</p>
        ) : (
          on.size === 0 && <p role="status" className="m-0 text-[13px] leading-5 text-text-secondary">{text("ask.again.none")}</p>
        )}
      </div>
    </Modal>
  );
}
