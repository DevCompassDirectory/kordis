// Kan (J2 3, U.9e, the mockup of U.9a): under the places of a shift and role, who said yes and who a supplier named,
// on no place yet. Per line the initials, the name and one quiet line: for a yes how long the akkoord can, his own times
// and for owner and planner his terms with where they come from; for a name of a supplier that without the akkoord he
// stands nowhere. Owner and planner tick who comes, never more than there are open places; the menu has Dit keer niet.
// A full line keeps who is left with Laten weten. From ten people the list folds in with Toon alle {count}, below the
// first ten, so opening it does not move what is above. The project lead sees the names without terms and without boxes.
import { useState } from "react";
import "~/core/i18n/ask";
import { formatDay, formatTime } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { TermsSummary } from "~/core/patterns/terms/TermsSummary";
import { Avatar, Button, Checkbox, Dropdown } from "~/core/ui";
import { type CanEntry, canKey, type CanYes, daysLeftText } from "~/modules/asks/approve";

/** From this many people Kan folds in. */
export const CAN_FOLD = 10;

export interface CanListProps {
  live: CanEntry[];
  lapsed: CanYes[];
  /** Who asks other terms: with Antwoorden to his row in Uitvragen, never with a box (0120). */
  asking?: CanYes[];
  answerHref?: (entry: CanYes) => string;
  /** Open places of this shift and role: as many can be ticked. */
  open: number;
  /** Owner or planner, and the project can be changed. */
  manager: boolean;
  /** The shift, for the label of a box. */
  shiftName: string;
  selected: Set<string>;
  onToggle: (entry: CanEntry, on: boolean) => void;
  onNotThisTime: (entry: CanEntry) => void;
  onLetKnow: (entries: CanEntry[]) => void;
  /** For a ticked person: on how many other shifts he can and is not ticked yet, where a place is open (3.138). */
  alsoOf?: (entry: CanEntry) => number;
  /** Ticks him there too. */
  onAlso?: (entry: CanEntry) => void;
  now?: Date;
}

const menuButton =
  "inline-flex h-7 min-w-8 items-center justify-center rounded-sm border border-border-default bg-surface px-2 text-text-secondary hover:bg-surface-sunken";

const quiet = "text-[13px] leading-5 text-text-secondary";

export function CanList({ live, lapsed, asking = [], answerHref, open, manager, shiftName, selected, onToggle, onNotThisTime, onLetKnow, alsoOf, onAlso, now }: CanListProps) {
  const text = useText();
  const [all, setAll] = useState(false);
  // Only lapsed answers is nothing to do: Kan stays away (Pascal 28-12). With a yes that stands they come along.
  if (live.length === 0 && asking.length === 0) return null;
  const full = open <= 0;
  const chosenHere = live.filter((e) => selected.has(canKey(e))).length;
  const rows: CanEntry[] = [...live, ...lapsed];
  const shown = all || rows.length <= CAN_FOLD ? rows : rows.slice(0, CAN_FOLD);
  return (
    <div data-can="" className="mt-2 rounded-md bg-surface-sunken px-3 py-2">
      <div className="flex min-h-8 flex-wrap items-center gap-x-2 gap-y-1">
        <span className="text-[13px] leading-5 font-semibold">{text("ask.can.title")}</span>
        {live.length > 0 && <span className={quiet}>{text(full ? "ask.can.full" : "ask.can.meta", { count: live.length })}</span>}
        {full && manager && live.length > 0 && (
          <span className="ml-auto">
            <Button size="sm" onClick={() => onLetKnow(live)}>
              {text("ask.letKnow.button", { count: live.length })}
            </Button>
          </span>
        )}
      </div>
      <ul className="m-0 flex list-none flex-col p-0">
        {shown.map((e) => {
          const key = canKey(e);
          const on = selected.has(key);
          const box = manager && !full && !e.lapsed;
          return (
            <li
              key={key}
              data-can-entry={key}
              data-can-kind={e.kind}
              data-lapsed={e.lapsed ? "" : undefined}
              className="flex items-start gap-3 border-t border-border-subtle py-2.5 first:border-t-0"
            >
              {box && (
                <span className="pt-1">
                  <Checkbox name={`can-${key}`} checked={on} disabled={!on && chosenHere >= open} onChange={(next) => onToggle(e, next)}>
                    <span className="sr-only">{text("ask.approve.select", { name: e.name, shift: shiftName })}</span>
                  </Checkbox>
                </span>
              )}
              <Avatar name={e.name} />
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="text-[14px] leading-5 font-medium [overflow-wrap:anywhere]">{e.name}</span>
                <Meta entry={e} full={full} manager={manager} now={now} />
                {on && alsoOf && onAlso && alsoOf(e) > 0 && (
                  <span data-can-also="" className="pt-1">
                    <Button size="sm" variant="ghost" onClick={() => onAlso(e)}>
                      {text("ask.can.also", { count: alsoOf(e), name: e.name })}
                    </Button>
                  </span>
                )}
              </span>
              {manager && !e.lapsed && (
                <Dropdown
                  align="end"
                  buttonClassName={menuButton}
                  trigger={
                    <>
                      <span aria-hidden="true" className="text-[16px] leading-none">⋯</span>
                      <span className="sr-only">{text("ask.recipient.menu", { name: e.name })}</span>
                    </>
                  }
                  items={[{ label: text("ask.approve.notThisTime"), onSelect: () => onNotThisTime(e), danger: true }]}
                />
              )}
            </li>
          );
        })}
        {asking.map((e) => (
          <li key={canKey(e)} data-can-asking={e.recipientId} className="flex items-center gap-3 border-t border-border-subtle py-2.5 first:border-t-0">
            <Avatar name={e.name} />
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="text-[14px] leading-5 font-medium [overflow-wrap:anywhere]">{e.name}</span>
              <span className={quiet}>{text("ask.can.asksTerms")}</span>
            </span>
            {manager && answerHref && (
              <Button size="sm" href={answerHref(e)}>
                {text("ask.can.answer")}
              </Button>
            )}
          </li>
        ))}
      </ul>
      {rows.length > CAN_FOLD && (
        <div className="border-t border-border-subtle pt-2">
          <Button size="sm" variant="ghost" onClick={() => setAll((v) => !v)}>
            {all ? text("ask.can.showLess") : text("ask.can.showAll", { count: rows.length })}
          </Button>
        </div>
      )}
      {manager && !full && chosenHere > 0 && chosenHere >= open && (
        <p data-can-limit="" className={`m-0 pt-1 ${quiet}`}>
          {text("ask.can.limit", { count: open })}
        </p>
      )}
    </div>
  );
}

function Meta({ entry: e, full, manager, now }: { entry: CanEntry; full: boolean; manager: boolean; now?: Date }) {
  const text = useText();
  if (e.kind === "crew") {
    return (
      <span className={quiet}>
        {text(full ? "ask.can.crewWaiting" : "ask.can.crew", { supplier: e.supplierName })}
        {e.missing === true && ` · ${text("status.slot.missing")}`}
      </span>
    );
  }
  if (e.lapsed) return <span className={quiet}>{text("ask.approve.lapsed", { date: formatDay(e.lapsedOn ?? e.validUntil) })}</span>;
  if (full) return <span className={quiet}>{text("ask.can.waitingWord")}</span>;
  if (!manager) return <span className={quiet}>{text("ask.approve.waitingPlanner")}</span>;
  const left = daysLeftText(e.validUntil, now);
  return (
    <>
      <span data-days-left="" className={quiet}>
        {text(left.key, left.values)} · {text("ask.approve.until", { date: formatDay(e.validUntil) })}
      </span>
      {e.startsAt && e.endsAt && (
        <span data-own-times="" className={quiet}>
          {text("ask.approve.times", { start: formatTime(e.startsAt), end: formatTime(e.endsAt) })}
        </span>
      )}
      {e.terms && (
        <span data-terms-source={e.terms.source} className="mt-1 text-[12px] leading-4 text-text-secondary">
          {text(
            e.terms.source === "agreement"
              ? "ask.approve.terms.agreement"
              : e.terms.differs
                ? "ask.approve.terms.differs"
                : "ask.approve.terms.own",
          )}
          {" · "}
          <TermsSummary terms={e.terms.values} density="line" />
        </span>
      )}
    </>
  );
}
