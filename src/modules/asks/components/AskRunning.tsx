// Lopend (J16, O.49a, as in the proef): when it was sent and by when you want an answer, the four tiles, and Wie je vroeg
// with a row per party. There is one inquiry per project; are there more from before, their rows stand together. Is none
// running, the last closed one stays here to read.
import "~/core/i18n/ask";
import { useEffect, useRef, useState } from "react";
import { errorText } from "~/core/data/functionError";
import { formatMomentDate, formatShortDay, today } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { Accordion, Button, Card, useToast } from "~/core/ui";
import { type AskRecipient, type AskSupplier, asksTerms, type Place, type ProjectAsk, remindAsk, type RunFigures, waitsForAnswer } from "~/modules/asks/asks";
import { AdjustAskDialog, type AskTarget } from "./AdjustAskDialog";
import { AskParty, type PlaceOf } from "./AskParty";
import { AskPartyCrew } from "./AskPartyCrew";
import { AskTiles } from "./AskTiles";
import { EditMessageDialog } from "./EditMessageDialog";
import { RemoveRecipientDialog } from "./RemoveRecipientDialog";

/** From this many parties every row starts closed, but the first that asks something of you. */
const MANY = 10;

export interface AskRunningProps {
  /** The running inquiries, or the last closed one. */
  asks: ProjectAsk[];
  figures: RunFigures;
  project: { id: string; name: string };
  placeOf: PlaceOf;
  /** ?persoon=: the row that stands open. */
  person: string | null;
  /** Owner or planner: sees suppliers and terms, and decides. */
  manager: boolean;
  /** He may change this project. */
  canEdit: boolean;
  /** Opens the asking, with these places chosen. */
  onAsk?: (places: Place[]) => void;
  onChanged: () => Promise<void>;
}

type Party = { id: string; ask: ProjectAsk } & ({ recipient: AskRecipient } | { supplier: AskSupplier });

export function AskRunning({ asks, figures, project, placeOf, person, manager, canEdit, onAsk, onChanged }: AskRunningProps) {
  const text = useText();
  const toast = useToast();
  const list = useRef<HTMLDivElement>(null);
  const [work, setWork] = useState<{ kind: "adjust" | "remove"; who: AskTarget } | { kind: "message"; ask: ProjectAsk } | null>(null);
  const [reminding, setReminding] = useState(false);
  const parties: Party[] = asks.flatMap((ask) => [
    ...ask.recipients.map((recipient) => ({ id: recipient.recipientId, ask, recipient })),
    ...(manager ? ask.suppliers.filter((s) => s.requestId).map((supplier) => ({ id: supplier.requestId as string, ask, supplier })) : []),
  ]);
  const wanting = parties.find((p) => manager && "recipient" in p && asksTerms(p.recipient));
  const openId = person && parties.some((p) => p.id === person) ? person : parties.length > MANY ? wanting?.id : parties[0]?.id;
  const can = (ask: ProjectAsk) => canEdit && ask.canAct && ask.state === "sent";

  const show = (id: string) => {
    const row = list.current?.querySelector(`[data-ask-party="${id}"]`)?.closest("details");
    if (!row) return null;
    row.open = true;
    row.scrollIntoView?.({ block: "center" });
    return row;
  };
  useEffect(() => {
    if (person) show(person);
  }, [person]);

  const done = async () => {
    setWork(null);
    await onChanged();
  };
  const waiting = parties.filter((p) => can(p.ask) && waitsForAnswer("recipient" in p ? p.recipient : p.supplier));
  const remind = async (who: Party[]) => {
    setReminding(true);
    const results = [];
    for (const p of who) results.push(await remindAsk(p.ask.id, "recipient" in p ? { recipientId: p.id } : { requestId: p.id }));
    setReminding(false);
    const sent = results.filter((r) => r.ok).length;
    const failed = results.find((r) => !r.ok);
    if (sent > 0) {
      const only = who.length === 1 ? who[0] : null;
      toast.confirm(
        only
          ? text("ask.recipient.remind.done", { name: "recipient" in only ? only.recipient.name : only.supplier.name })
          : text("ask.party.remindAll.done", { count: sent }),
      );
    } else if (failed && !failed.ok) {
      const e =
        failed.error.reason === "reminded" || failed.error.reason === "today"
          ? { key: "status.step.remindLimit" as const, values: undefined }
          : errorText(failed.error);
      toast.problem(text(e.key, e.values));
    }
    await onChanged();
  };
  const actionsOf = (p: Party) => {
    if (!can(p.ask)) return undefined;
    const who: AskTarget = "recipient" in p ? { ask: p.ask, recipient: p.recipient } : { supplier: p.supplier };
    return {
      onAdjust: () => setWork({ kind: "adjust", who }),
      onRemove: () => setWork({ kind: "remove", who }),
      onRemind: () => void remind([p]),
    };
  };
  const head = asks[0];
  if (!head) return null;
  return (
    <div data-ask-running="" className="flex flex-col gap-3.5">
      <div className="flex min-h-9 flex-wrap items-center gap-x-3 gap-y-2">
        <p className="m-0 flex flex-wrap items-center gap-x-3 text-[13px] leading-5 text-text-secondary">
          <span data-ask-sent="">
            {head.state === "closed"
              ? text("ask.sent.closedOn", { date: formatMomentDate(head.updatedAt) })
              : text("ask.run.sent", {
                  date: head.sentAt ? formatShortDay(today(new Date(head.sentAt))) : "",
                  until: head.feedbackBy ? formatShortDay(head.feedbackBy) : "",
                })}
          </span>
          {can(head) && (
            <Button variant="link" onClick={() => setWork({ kind: "message", ask: head })}>
              {text("ask.run.change")}
            </Button>
          )}
        </p>
        {onAsk && (
          <span className="ml-auto">
            <Button icon="+" onClick={() => onAsk([])}>
              {text("ask.run.add")}
            </Button>
          </span>
        )}
      </div>
      <AskTiles
        figures={figures}
        manager={manager}
        onShow={(r) => show(r.recipientId)?.querySelector("summary")?.focus({ preventScroll: true })}
        onAsk={onAsk}
      />
      <Card
        title={text("ask.party.title")}
        as="h2"
        region
        flush
        action={
          waiting.length > 1 ? (
            <Button variant="link" disabled={reminding} onClick={() => void remind(waiting)}>
              {text("ask.party.remindAll")}
            </Button>
          ) : undefined
        }
      >
        <div ref={list}>
          <Accordion variant="rows" bare>
            {parties.map((p) =>
              "recipient" in p ? (
                <AskParty
                  key={p.id}
                  ask={p.ask}
                  recipient={p.recipient}
                  placeOf={placeOf}
                  open={p.id === openId}
                  manager={manager}
                  actions={actionsOf(p)}
                  onDone={() => void onChanged()}
                />
              ) : (
                <AskPartyCrew key={p.id} supplier={p.supplier} placeOf={placeOf} open={p.id === openId} actions={actionsOf(p)} />
              ),
            )}
          </Accordion>
        </div>
      </Card>
      {!manager && <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("ask.sent.noTerms")}</p>}
      {work?.kind === "adjust" && <AdjustAskDialog who={work.who} placeOf={placeOf} onClose={() => setWork(null)} onDone={() => void done()} />}
      {work?.kind === "remove" && <RemoveRecipientDialog who={work.who} project={project} onClose={() => setWork(null)} onDone={() => void done()} />}
      {work?.kind === "message" && <EditMessageDialog ask={work.ask} onClose={() => setWork(null)} onDone={() => void done()} />}
    </div>
  );
}
