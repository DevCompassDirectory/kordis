// Uit de uitvraag halen (J16, O.49a, as in the proef): a zzp'er (remove-ask-recipient), or a party with people, whose
// whole request goes (withdraw-crew-request). It says what lapses. Who stands on a place is taken off it first, in
// Inplannen; the database refuses it as well (0120, reason placed).
import "~/core/i18n/ask";
import { useState } from "react";
import { errorText } from "~/core/data/functionError";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { Button, Modal, useToast } from "~/core/ui";
import { removeAskRecipient, shortName, withdrawAskRequest } from "~/modules/asks/asks";
import type { AskTarget } from "./AdjustAskDialog";

export interface RemoveRecipientDialogProps {
  who: AskTarget;
  project: { id: string; name: string };
  onClose: () => void;
  onDone: () => void;
}

export function RemoveRecipientDialog({ who, project, onClose, onDone }: RemoveRecipientDialogProps) {
  const text = useText();
  const toast = useToast();
  const crew = "supplier" in who;
  const party = crew ? who.supplier : who.recipient;
  const name = crew ? party.name : shortName(party.name);
  const [placed, setPlaced] = useState(Boolean(party.placedShift));
  const [failure, setFailure] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const lapse = crew
    ? { key: "ask.remove.names" as const, count: new Set((who.supplier.names ?? []).map((n) => n.name)).size }
    : { key: "ask.remove.yes" as const, count: who.recipient.answers.filter((a) => a.answer === "yes" && a.state === "open").length };
  const remove = async () => {
    setBusy(true);
    setFailure(null);
    const result = crew ? await withdrawAskRequest(who.supplier.requestId ?? "") : await removeAskRecipient(who.recipient.recipientId);
    setBusy(false);
    if (!result.ok) {
      if (result.error.reason === "placed") return setPlaced(true);
      const e = errorText(result.error);
      return setFailure(text(e.key, e.values));
    }
    toast.confirm(text("ask.remove.done", { name }));
    onDone();
  };
  const plan = `${href("projectTeam", { id: project.id })}${party.placedShift ? `?shift=${party.placedShift}` : ""}`;
  return (
    <Modal
      open
      onClose={onClose}
      title={text("ask.remove.title", { name: party.name })}
      footer={
        <>
          <Button onClick={onClose}>{text("common.cancel")}</Button>
          {placed ? (
            <Button variant="primary" href={plan}>
              {text("ask.remove.toPlan")}
            </Button>
          ) : (
            <Button variant="primary" loading={busy} onClick={() => void remove()}>
              {text("ask.remove.confirm")}
            </Button>
          )}
        </>
      }
    >
      <div className="flex flex-col gap-2.5 text-[14px] leading-[22px] [&_p]:m-0">
        {placed ? (
          <p>{text(crew ? "ask.remove.placedCrew" : "ask.remove.placed", { name })}</p>
        ) : (
          <>
            <p>{text("ask.remove.body", { name, project: project.name })}</p>
            {lapse.count > 0 && <p>{text(lapse.key, { name, count: lapse.count })}</p>}
            <p className="text-text-secondary">{text("ask.remove.rule")}</p>
          </>
        )}
        {failure && (
          <p role="alert" className="text-[13px] text-danger-fg">
            {failure}
          </p>
        )}
      </div>
    </Modal>
  );
}
