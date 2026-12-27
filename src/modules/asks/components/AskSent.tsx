// Wat er binnenkwam (J16 3.5): per inquiry a line that folds open. Closed: when it was sent, the day to come back,
// how many answered of how many, and how many places that fills for now. Open: per recipient his state, with
// Herinneren at most once a day, and for a supplier also Plekken bijvragen. Per inquiry Sluiten. A concept stands here
// too, with Verder and Weggooien. A project lead sees only the zzp'ers, and acts only on an inquiry he made.
import "~/core/i18n/ask";
import { formatMomentDate, formatShortDay } from "~/core/i18n/format";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import { Accordion, AccordionItem, Button, Card } from "~/core/ui";
import type { AskRecipient, AskSupplier, ProjectAsk, RecipientState, SupplierState } from "~/modules/asks/asks";

const recipientWord: Record<RecipientState, TextKey> = {
  asked: "ask.recipient.state.asked",
  seen: "ask.recipient.state.viewed",
  answered: "ask.recipient.state.answered",
  lapsed: "ask.recipient.state.lapsed",
};

const supplierWord: Partial<Record<SupplierState, TextKey>> = {
  new: "ask.recipient.state.new",
  seen: "ask.recipient.state.viewed",
  names: "ask.recipient.state.named",
  declined: "ask.recipient.state.declined",
};

export interface AskSentProps {
  asks: ProjectAsk[];
  /** The inquiry to show open, such as ?uitvraag=<id>. */
  openId: string | null;
  /** Buttons that change something: not in the archive or after cancelling. */
  canEdit: boolean;
  lead: boolean;
  onContinue: (ask: ProjectAsk) => void;
  onDiscard: (ask: ProjectAsk) => void;
  onClose: (ask: ProjectAsk) => void;
  onRemind: (ask: ProjectAsk, to: { recipient: AskRecipient } | { supplier: AskSupplier }) => void;
  onMore: (ask: ProjectAsk, supplier: AskSupplier) => void;
}

export function AskSent({ asks, openId, canEdit, lead, onContinue, onDiscard, onClose, onRemind, onMore }: AskSentProps) {
  const text = useText();
  return (
    <Card title={text("ask.sent.title")} as="h2" region flush count={asks.length || undefined}>
      {asks.length === 0 ? (
        <p className="m-0 px-4 py-4 text-[14px] leading-[22px] text-text-secondary">{text("ask.sent.none")}</p>
      ) : (
        <div data-ask-sent="" className="p-3">
          <Accordion>
            {asks.map((ask) =>
              ask.state === "draft" ? (
                <AccordionItem
                  key={ask.id}
                  title={text("ask.sent.draft", { date: formatMomentDate(ask.updatedAt) })}
                  meta={text("ask.send.places", { count: ask.places })}
                  defaultOpen={openId === ask.id}
                >
                  <div data-ask-item={ask.id} className="flex flex-wrap gap-2">
                    {canEdit && ask.canAct && (
                      <>
                        <Button size="sm" variant="primary" onClick={() => onContinue(ask)}>{text("ask.sent.draft.continue")}</Button>
                        <Button size="sm" variant="ghost" onClick={() => onDiscard(ask)}>{text("ask.sent.draft.discard")}</Button>
                      </>
                    )}
                  </div>
                </AccordionItem>
              ) : (
                <AccordionItem
                  key={ask.id}
                  title={
                    ask.state === "closed"
                      ? text("ask.sent.closedOn", { date: formatMomentDate(ask.updatedAt) })
                      : text("ask.sent.row", {
                          date: ask.sentAt ? formatMomentDate(ask.sentAt) : "",
                          until: ask.feedbackBy ? formatShortDay(ask.feedbackBy) : "",
                        })
                  }
                  meta={`${text("ask.sent.answered", { answered: ask.answered, total: ask.people })} · ${text("ask.sent.places", { filled: ask.provisional, total: ask.places })}`}
                  defaultOpen={openId === ask.id}
                >
                  <div data-ask-item={ask.id} className="flex flex-col gap-3">
                    <ul className="m-0 flex list-none flex-col divide-y divide-border-subtle rounded-md border border-border-subtle p-0">
                      {ask.recipients.map((r) => {
                        const asked = ask.items.length - r.skip.length;
                        return (
                          <li key={r.recipientId} data-ask-recipient={r.recipientId} className="flex min-h-11 flex-wrap items-center justify-between gap-x-4 gap-y-1 px-3 py-2">
                            <span className="flex min-w-0 flex-col">
                              <span className="text-[14px] leading-5 font-medium">{r.name}</span>
                              <span className="text-[13px] leading-5 text-text-secondary">
                                {text(recipientWord[r.state])}
                                {r.state !== "asked" && r.state !== "seen" && ` · ${text("ask.recipient.yes", { yes: r.yes, count: asked })}`}
                              </span>
                            </span>
                            {canEdit && ask.canAct && r.remindable && (
                              <Button size="sm" onClick={() => onRemind(ask, { recipient: r })}>{text("ask.recipient.remind")}</Button>
                            )}
                          </li>
                        );
                      })}
                      {!lead &&
                        ask.suppliers.map((s) => {
                          const word = s.state ? supplierWord[s.state] : undefined;
                          return (
                            <li key={s.requestId ?? s.supplierConnectionId} data-ask-supplier={s.requestId} className="flex min-h-11 flex-wrap items-center justify-between gap-x-4 gap-y-1 px-3 py-2">
                              <span className="flex min-w-0 flex-col">
                                <span className="text-[14px] leading-5 font-medium">{s.name}</span>
                                <span className="text-[13px] leading-5 text-text-secondary">
                                  {[
                                    word ? text(word) : null,
                                    text("ask.recipient.filled", { filled: s.filled ?? 0, total: s.total ?? 0 }),
                                    (s.unavailable ?? 0) > 0 ? text("ask.recipient.notSupplied", { count: s.unavailable ?? 0 }) : null,
                                  ].filter(Boolean).join(" · ")}
                                </span>
                              </span>
                              {canEdit && ask.state === "sent" && ask.canAct && (
                                <span className="flex flex-wrap gap-2">
                                  {s.remindable && (
                                    <Button size="sm" onClick={() => onRemind(ask, { supplier: s })}>{text("ask.recipient.remind")}</Button>
                                  )}
                                  {s.state !== "declined" && s.state !== "closed" && (
                                    <Button size="sm" onClick={() => onMore(ask, s)}>{text("ask.recipient.more")}</Button>
                                  )}
                                </span>
                              )}
                            </li>
                          );
                        })}
                    </ul>
                    {lead && <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("ask.sent.noTerms")}</p>}
                    {canEdit && ask.state === "sent" && ask.canAct && (
                      <div className="flex justify-end">
                        <Button size="sm" variant="ghost" onClick={() => onClose(ask)}>{text("ask.close")}</Button>
                      </div>
                    )}
                  </div>
                </AccordionItem>
              ),
            )}
          </Accordion>
        </div>
      )}
    </Card>
  );
}
