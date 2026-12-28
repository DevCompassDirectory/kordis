// Wat er binnenkwam (J16 3.5, the mockup of U.9a): per inquiry a line that folds open. Closed: when it was sent,
// the day to come back, how many are asked and how many answered. Open: per recipient his initials, his state as a
// label, and a menu (⋯): for a zzp'er Aanpassen, Herinneren at most once a day and Verwijderen uit de uitvraag; for a supplier Aantal
// aanpassen, Plekken bijvragen, Herinneren and Verwijderen uit de uitvraag. A sent inquiry stays workable (U.9): Mensen
// erbij vragen, Plekken erbij, Bericht en datum wijzigen and Sluiten. A concept stands here too, with Verder and
// Weggooien. A project lead sees only the zzp'ers, and acts only on an inquiry he made.
import type { ReactNode } from "react";
import "~/core/i18n/ask";
import { formatMomentDate, formatShortDay } from "~/core/i18n/format";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import { Accordion, AccordionItem, Avatar, Button, Card, Dropdown, type DropdownItem, Pill } from "~/core/ui";
import type { AskRecipient, AskSupplier, ProjectAsk, RecipientState, SupplierState } from "~/modules/asks/asks";

const recipientWord: Record<RecipientState, TextKey> = {
  asked: "ask.recipient.state.asked",
  seen: "ask.recipient.state.viewed",
  answered: "ask.recipient.state.answered",
  lapsed: "ask.recipient.state.lapsed",
};

const recipientTone: Record<RecipientState, "brand" | "neutral"> = {
  asked: "neutral",
  seen: "neutral",
  answered: "brand",
  lapsed: "neutral",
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
  /** Whether the project has open places this inquiry does not hold yet; without them there is no Plekken erbij. */
  hasNewPlaces?: (ask: ProjectAsk) => boolean;
  onEditMessage: (ask: ProjectAsk) => void;
}

const menuButton =
  "inline-flex h-7 min-w-8 items-center justify-center rounded-sm border border-border-default bg-surface px-2 text-text-secondary hover:bg-surface-sunken";

// One row of a recipient, as in the mockup: initials, the name with one quiet line, the state as a label, the menu.
function Row({ children, ...data }: { children: ReactNode; [key: `data-${string}`]: string | undefined }) {
  return (
    <li {...data} className="flex min-h-12 items-center gap-3 border-t border-border-subtle py-2.5 first:border-t-0">
      {children}
    </li>
  );
}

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

// 3 gevraagd · 2 hebben geantwoord: every zzp'er and every supplier, as the mockup counts them. A supplier has
// answered when he gave names or said he cannot. A project lead does not see the suppliers, so they do not count.
function summary(ask: ProjectAsk, lead: boolean, text: ReturnType<typeof useText>) {
  const suppliers = lead ? [] : ask.suppliers;
  const answered = ask.answered + suppliers.filter((s) => s.state === "names" || s.state === "declined").length;
  return text("ask.sent.answered", { answered, total: ask.people + suppliers.length });
}

export function AskSent({
  asks, openId, canEdit, lead, onContinue, onDiscard, onClose, onRemind, onMore, onEdit, onRemove, onCount, onAddPeople, onAddLines, hasNewPlaces,
  onEditMessage,
}: AskSentProps) {
  const text = useText();
  return (
    <Card title={text("ask.sent.title")} as="h2" region flush count={asks.length || undefined}>
      {asks.length === 0 ? (
        <p className="m-0 px-4 py-4 text-[14px] leading-[22px] text-text-secondary">{text("ask.sent.none")}</p>
      ) : (
        <div data-ask-sent="">
          <Accordion bare>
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
                  meta={summary(ask, lead, text)}
                  defaultOpen={openId === ask.id}
                >
                  <div data-ask-item={ask.id} className="flex flex-col gap-3">
                    {canEdit && ask.state === "sent" && ask.canAct && (
                      <div data-ask-actions="" className="flex flex-wrap items-center gap-2">
                        <Button size="sm" onClick={() => onAddPeople(ask)}>{text("ask.sent.addPeople")}</Button>
                        {(hasNewPlaces?.(ask) ?? true) && <Button size="sm" onClick={() => onAddLines(ask)}>{text("ask.sent.addPlaces")}</Button>}
                        <Button size="sm" onClick={() => onEditMessage(ask)}>{text("ask.sent.editMessage")}</Button>
                        <Button size="sm" variant="ghost" className="text-danger-fg! hover:text-danger-fg!" onClick={() => onClose(ask)}>{text("ask.close")}</Button>
                      </div>
                    )}
                    <ul className="m-0 flex list-none flex-col p-0">
                      {ask.recipients.map((r) => {
                        const asked = ask.items.length - r.skip.length;
                        return (
                          <Row key={r.recipientId} data-ask-recipient={r.recipientId}>
                            <Avatar name={r.name} tone="sky" />
                            <span className="flex min-w-0 flex-1 flex-col">
                              <span className="text-[14px] leading-5 font-medium">{r.name}</span>
                              <span className="text-[13px] leading-5 text-text-secondary">
                                {text(recipientWord[r.state])}
                                {r.state !== "asked" && r.state !== "seen" && ` · ${text("ask.recipient.yes", { yes: r.yes, count: asked })}`}
                              </span>
                            </span>
                            <Pill tone={recipientTone[r.state]} className="max-sm:hidden">{text(recipientWord[r.state])}</Pill>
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
                          </Row>
                        );
                      })}
                      {!lead &&
                        ask.suppliers.map((s) => {
                          const word = s.state ? supplierWord[s.state] : undefined;
                          return (
                            <Row key={s.requestId ?? s.supplierConnectionId} data-ask-supplier={s.requestId ?? undefined}>
                              <Avatar name={s.name} tone="lila" />
                              <span className="flex min-w-0 flex-1 flex-col">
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
                              {word && <Pill tone={s.state === "names" ? "lila" : "neutral"} className="max-sm:hidden">{text(word)}</Pill>}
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
                            </Row>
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
