// Wat er binnenkwam (J16 3.5): per inquiry a line that folds open. Closed: when it was sent, the day to come back,
// how many answered of how many, and how many places that fills for now. Open: per recipient his state and a menu
// (⋯): for a zzp'er Aanpassen, Herinneren at most once a day and Verwijderen uit de uitvraag; for a supplier Aantal
// aanpassen, Plekken bijvragen, Herinneren and Verwijderen uit de uitvraag. A sent inquiry stays workable (U.9): Mensen
// erbij vragen, Plekken erbij, Bericht en datum wijzigen and Sluiten. A concept stands here too, with Verder and
// Weggooien. A project lead sees only the zzp'ers, and acts only on an inquiry he made.
import "~/core/i18n/ask";
import { formatMomentDate, formatShortDay } from "~/core/i18n/format";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import { Accordion, AccordionItem, Button, Card, Dropdown, type DropdownItem } from "~/core/ui";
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
  onEdit: (ask: ProjectAsk, recipient: AskRecipient) => void;
  onRemove: (ask: ProjectAsk, who: { recipient: AskRecipient } | { supplier: AskSupplier }) => void;
  onCount: (ask: ProjectAsk, supplier: AskSupplier) => void;
  onAddPeople: (ask: ProjectAsk) => void;
  onAddLines: (ask: ProjectAsk) => void;
  onEditMessage: (ask: ProjectAsk) => void;
}

const menuButton =
  "inline-flex size-9 items-center justify-center rounded-md border border-border-subtle bg-surface text-text-secondary hover:bg-surface-sunken";

function RowMenu({ name, items }: { name: string; items: DropdownItem[] }) {
  const text = useText();
  if (items.length === 0) return null;
  return (
    <Dropdown
      align="end"
      buttonClassName={menuButton}
      trigger={
        <>
          <span aria-hidden="true" className="text-[16px] leading-none">⋯</span>
          <span className="sr-only">{text("ask.recipient.menu", { name })}</span>
        </>
      }
      items={items}
    />
  );
}

export function AskSent({
  asks, openId, canEdit, lead, onContinue, onDiscard, onClose, onRemind, onMore, onEdit, onRemove, onCount, onAddPeople, onAddLines,
  onEditMessage,
}: AskSentProps) {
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
                    {canEdit && ask.state === "sent" && ask.canAct && (
                      <div data-ask-actions="" className="flex flex-wrap items-center gap-2">
                        <Button size="sm" onClick={() => onAddPeople(ask)}>{text("ask.sent.addPeople")}</Button>
                        <Button size="sm" onClick={() => onAddLines(ask)}>{text("ask.sent.addPlaces")}</Button>
                        <Button size="sm" onClick={() => onEditMessage(ask)}>{text("ask.sent.editMessage")}</Button>
                        <span className="ml-auto">
                          <Button size="sm" variant="ghost" onClick={() => onClose(ask)}>{text("ask.close")}</Button>
                        </span>
                      </div>
                    )}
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
                            {canEdit && ask.state === "sent" && ask.canAct && (
                              <RowMenu
                                name={r.name}
                                items={[
                                  { label: text("ask.recipient.edit"), onSelect: () => onEdit(ask, r) },
                                  ...(r.remindable ? [{ label: text("ask.recipient.remind"), onSelect: () => onRemind(ask, { recipient: r }) }] : []),
                                  { label: text("ask.recipient.remove"), onSelect: () => onRemove(ask, { recipient: r }), danger: true, divider: true },
                                ]}
                              />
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
                                <span className="text-[14px] leading-5 font-medium">
                                  {s.name}
                                  <span className="font-normal text-text-secondary"> · {text("ask.recipient.supplier")}</span>
                                </span>
                                <span className="text-[13px] leading-5 text-text-secondary">
                                  {[
                                    word ? text(word) : null,
                                    text("ask.recipient.filled", { filled: s.filled ?? 0, total: s.total ?? 0 }),
                                    (s.unavailable ?? 0) > 0 ? text("ask.recipient.notSupplied", { count: s.unavailable ?? 0 }) : null,
                                  ].filter(Boolean).join(" · ")}
                                </span>
                              </span>
                              {canEdit && ask.state === "sent" && ask.canAct && s.state !== "declined" && s.state !== "closed" && (
                                <RowMenu
                                  name={s.name}
                                  items={[
                                    ...((s.counts ?? []).length > 0 ? [{ label: text("ask.recipient.count"), onSelect: () => onCount(ask, s) }] : []),
                                    { label: text("ask.recipient.more"), onSelect: () => onMore(ask, s) },
                                    ...(s.remindable ? [{ label: text("ask.recipient.remind"), onSelect: () => onRemind(ask, { supplier: s }) }] : []),
                                    { label: text("ask.recipient.remove"), onSelect: () => onRemove(ask, { supplier: s }), danger: true, divider: true },
                                  ]}
                                />
                              )}
                            </li>
                          );
                        })}
                    </ul>
                    {lead && <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("ask.sent.noTerms")}</p>}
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
