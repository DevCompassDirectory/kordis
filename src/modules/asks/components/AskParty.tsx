// One zzp'er in Wie je vroeg (J16, O.49a, as in the proef): closed his name, what he said and until when his yes holds;
// open the shifts he is asked for with his answer, his terms for owner and planner, and what you can do. Other terms
// than the standing agreement wait here for Akkoord or Niet akkoord. AskShiftList is shared with AskPartyCrew.
import "~/core/i18n/ask";
import { type ReactNode, useState } from "react";
import { HelpTip } from "~/core/content/HelpTip";
import { errorText } from "~/core/data/functionError";
import { formatMomentDate, formatShortDay, formatTime } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { TermsSummary } from "~/core/patterns/terms/TermsSummary";
import { AccordionItem, Avatar, Button, cx, Pill, useToast } from "~/core/ui";
import {
  type AskAnswer,
  answerWord,
  type AskRecipient,
  asksTerms,
  decideAskTerms,
  type Place,
  type ProjectAsk,
  shortName,
  standOf,
  waitsForAnswer,
} from "~/modules/asks/asks";

export type PlaceOf = (shiftId: string, roleId: string) => Place | undefined;

export interface AskShiftRow {
  key: string;
  place: Place;
  answer: ReactNode;
  /** The open place this is about: in the light purple of a choice (O.49b). */
  hit?: boolean;
}

/**
 * The shifts of one party with what was said. With one role a line per shift. With more roles a block per shift: the
 * day, the shift and the time on top, and under it a line per role with what was said, so a day reads as one thing.
 * The list follows its own width, not the screen's: in a narrow column the time goes under the shift.
 */
export function AskShiftList({ rows }: { rows: AskShiftRow[] }) {
  const text = useText();
  const times = (place: Place) => text("ask.party.times", { start: formatTime(place.startsAt), end: formatTime(place.endsAt) });
  const when = (place: Place) => [formatShortDay(place.day), place.shiftName].filter(Boolean).join(" · ");
  const shifts: AskShiftRow[][] = [];
  for (const row of rows) {
    const last = shifts.at(-1);
    if (last && last[0]!.place.shiftId === row.place.shiftId) last.push(row);
    else shifts.push([row]);
  }
  if (new Set(rows.map((r) => r.place.roleId)).size > 1)
    return (
      <div className="@container max-w-[600px]">
        <ul data-ask-shifts="" className="m-0 list-none rounded-lg border border-border-subtle p-0 text-[13.5px] leading-5">
          {shifts.map((group) => (
            <li key={group[0]!.key} className="border-b border-border-faint px-3 pt-[9px] pb-1.5 last:border-b-0">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                <span className="font-medium">{when(group[0]!.place)}</span>
                <span className="text-text-secondary tabular-nums">{times(group[0]!.place)}</span>
              </div>
              <ul className="m-0 mt-1 list-none p-0">
                {group.map(({ key, place, answer, hit }) => (
                  <li
                    key={key}
                    data-hit={hit || undefined}
                    className={cx("-mx-1.5 flex flex-wrap items-baseline justify-between gap-x-4 rounded-md px-1.5 py-[3px]", hit && "bg-surface-tint-strong")}
                  >
                    <span className="min-w-0 text-text-secondary">{place.roleName}</span>
                    <span className="ml-auto flex items-center justify-end gap-1.5 text-right">{answer}</span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>
    );
  return (
    <div className="@container max-w-[600px]">
      <ul
        data-ask-shifts=""
        className="m-0 list-none rounded-lg border border-border-subtle p-0 text-[13.5px] leading-5 @xl:grid @xl:grid-cols-[minmax(9rem,1fr)_auto_minmax(7rem,max-content)] @xl:gap-x-4"
      >
      {rows.map(({ key, place, answer, hit }) => (
        <li
          key={key}
          data-hit={hit || undefined}
          className={cx(
            "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 border-b border-border-faint px-3 py-[9px] first:rounded-t-lg last:rounded-b-lg last:border-b-0 @xl:col-span-full @xl:grid-cols-subgrid",
            hit && "bg-surface-tint-strong",
          )}
        >
          <span className="min-w-0 font-medium break-words">{when(place)}</span>
          <span className="text-text-secondary tabular-nums @max-xl:row-start-2">{times(place)}</span>
          <span className="flex items-center justify-end gap-1.5 text-right @max-xl:max-w-[150px] @max-xl:row-span-2 @max-xl:row-start-1 @max-xl:col-start-2">{answer}</span>
        </li>
      ))}
      </ul>
    </div>
  );
}

/** What stands right of the name: the pill, and one quiet line that a phone puts under it. */
export function PartyAside({ pill, brand, note, tip }: { pill: string; brand: boolean; note?: string | null; tip?: ReactNode }) {
  return (
    <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1 sm:justify-end">
      <Pill tone={brand ? "brand" : "neutral"}>{pill}</Pill>
      {note && <span className="text-[13px] leading-5 whitespace-nowrap text-text-secondary">{note}</span>}
      {tip}
    </span>
  );
}

export interface AskPartyActions {
  onAdjust: () => void;
  onRemove: () => void;
  onRemind: () => void;
  /** Opnieuw vragen: only where he said Kan niet or his yes went. */
  onAgain?: () => void;
}

export function PartyFoot({ remind, actions }: { remind: boolean; actions: AskPartyActions }) {
  const text = useText();
  return (
    <div data-party-actions="" className="mt-3.5 flex flex-wrap gap-x-[18px] gap-y-1 border-t border-border-faint pt-2.5">
      <Button variant="link" onClick={actions.onAdjust}>
        {text("ask.party.adjust")}
      </Button>
      {remind && (
        <Button variant="link" onClick={actions.onRemind}>
          {text("ask.recipient.remind")}
        </Button>
      )}
      {actions.onAgain && (
        <Button variant="link" onClick={actions.onAgain}>
          {text("ask.party.again")}
        </Button>
      )}
      <Button variant="link-muted" onClick={actions.onRemove}>
        {text("ask.party.remove")}
      </Button>
    </div>
  );
}

export interface AskPartyProps {
  ask: ProjectAsk;
  recipient: AskRecipient;
  placeOf: PlaceOf;
  open: boolean;
  /** Owner or planner: decides on the terms. */
  manager: boolean;
  /** The buttons; left out on a closed inquiry, in the archive and for who may not. */
  actions?: AskPartyActions;
  /** After a decision on his terms. */
  onDone: () => void;
}

export function AskParty({ ask, recipient: r, placeOf, open, manager, actions, onDone }: AskPartyProps) {
  const text = useText();
  const name = shortName(r.name);
  const answers = new Map(r.answers.map((a) => [a.index, a]));
  const lines = ask.items.flatMap((it) => {
    const place = it.shiftId && !r.skip.includes(it.index) ? placeOf(it.shiftId, it.roleId) : undefined;
    return place ? [{ it, place, answer: answers.get(it.index) }] : [];
  });
  const stand = standOf(r);
  const yes = r.answers.filter((a) => a.answer === "yes" && (a.state === "open" || a.state === "assigned")).length;
  const pill = text(`ask.party.pill.${stand}`, { yes, total: Math.max(yes, lines.length) });
  const until = stand === "yes" || stand === "terms" ? r.lapsesOn : null;
  const roles = [...new Set(lines.map((l) => l.place.roleName))].join(", ");
  const note = until
    ? text("ask.party.until", { date: formatShortDay(until) })
    : stand === "none" && r.remindedAt
      ? text("ask.party.reminded", { date: formatMomentDate(r.remindedAt) })
      : null;
  const pending = asksTerms(r);
  // The terms of what he said yes to, each once; what waits for a decision stands in its own block.
  const terms = [
    ...new Map(
      r.answers
        .filter((a) => a.answer === "yes" && a.decision !== "pending" && a.state !== "lapsed" && a.terms)
        .map((a) => [JSON.stringify(a.terms), a.terms as NonNullable<AskAnswer["terms"]>]),
    ).values(),
  ];
  return (
    <AccordionItem
      title={<span data-ask-party={r.recipientId}>{r.name}</span>}
      meta={[r.businessName !== r.name ? r.businessName : null, roles, r.agreement ? text("ask.party.agreement") : null].filter(Boolean).join(" · ")}
      lead={<Avatar name={r.name} size="md" />}
      leadSize="avatar"
      defaultOpen={open}
      aside={
        <PartyAside
          pill={pill}
          brand={stand === "yes" || stand === "terms"}
          note={note}
          tip={until && <HelpTip article="vast-tot" text={text("ask.party.until.tip", { name, date: formatShortDay(until) })} />}
        />
      }
    >
      <AskShiftList rows={lines.map(({ it, place, answer }) => ({ key: it.id, place, answer: <Answer name={name} answer={answer} place={place} /> }))} />
      {pending &&
        (manager ? (
          <AsksTerms recipient={r} name={name} canDecide={Boolean(actions)} onDone={onDone} />
        ) : (
          <p className="m-0 mt-3 text-[13px] leading-5 text-text-secondary">{text("ask.party.asks.lead", { name })}</p>
        ))}
      {terms.map((tm, i) => (
        <p key={i} data-party-terms={tm.source} className="m-0 mt-3 text-[13px] leading-5 text-text-secondary">
          <TermsSummary terms={tm.values} density="line" />, {text(tm.source === "agreement" ? "ask.party.terms.agreement" : "ask.party.terms.own")}
        </p>
      ))}
      {actions && <PartyFoot remind={waitsForAnswer(r)} actions={actions} />}
    </AccordionItem>
  );
}

export function Answer({ name, answer: a, place }: { name: string; answer: AskAnswer | undefined; place: Place }) {
  const text = useText();
  const word = answerWord(a);
  if (!a || word === "none") return <span className="text-text-muted">{text("ask.party.answer.none")}</span>;
  if (word === "assigned")
    return (
      <span>
        <b className="font-semibold">{text("ask.party.answer.assigned")}</b>
        {a.place && (
          <span className="text-text-secondary">
            {" · "}
            {text(a.place === "firm" ? "ask.party.answer.assigned.firm" : "ask.party.answer.assigned.provisional")}
          </span>
        )}
      </span>
    );
  if (word !== "yes") return <span className="text-text-secondary">{text(`ask.party.answer.${word}`)}</span>;
  const own = (a.startsAt && a.startsAt !== place.startsAt) || (a.endsAt && a.endsAt !== place.endsAt);
  if (!own) return <b className="font-semibold">{text("ask.party.answer.yes")}</b>;
  return (
    <>
      <b className="font-semibold tabular-nums">
        {text("ask.party.answer.times", { start: formatTime(a.startsAt ?? place.startsAt), end: formatTime(a.endsAt ?? place.endsAt) })}
      </b>
      <HelpTip text={text("ask.party.answer.times.tip", { name })} />
    </>
  );
}

const words = ["none", "yes", "no", "lapsed", "expired", "assigned", "notThisTime"] as const;

/** The ? that says what each answer word means, one per line: the word as the row shows it, then what it means. */
export function AnswerWordsTip() {
  const text = useText();
  return (
    <HelpTip
      text={
        <span className="flex flex-col gap-1">
          {words.map((w) => (
            <span key={w}>
              <b className="font-semibold">{text(`ask.party.answer.${w}`)}</b>: {text(`ask.party.explain.${w}`)}
            </span>
          ))}
        </span>
      }
    />
  );
}

/** Other terms than the standing agreement: what he asks, and Akkoord or Niet akkoord (0120). */
function AsksTerms({ recipient: r, name, canDecide, onDone }: { recipient: AskRecipient; name: string; canDecide: boolean; onDone: () => void }) {
  const text = useText();
  const toast = useToast();
  const [busy, setBusy] = useState<"yes" | "no" | null>(null);
  const asked = r.answers.filter((a) => a.decision === "pending" && a.state === "open");
  const terms = [...new Map(asked.flatMap((a) => (a.terms ? [[JSON.stringify(a.terms), a.terms] as const] : []))).values()];
  const decide = async (accept: boolean) => {
    setBusy(accept ? "yes" : "no");
    const result = await decideAskTerms(r.recipientId, accept);
    setBusy(null);
    if (result.ok) toast.confirm(text(accept ? "ask.party.asks.yes.done" : "ask.party.asks.no.done", { name }));
    else if (result.error.reason === "decided") toast.problem(text("ask.party.asks.decided"));
    else {
      const e = errorText(result.error);
      toast.problem(text(e.key, e.values));
      return;
    }
    onDone();
  };
  return (
    <div data-asks-terms="" className="mt-3 max-w-[600px] rounded-lg bg-surface-tint px-3.5 py-3 text-[13.5px] leading-5">
      <p className="m-0 font-medium">
        {text("ask.party.asks", { name, count: asked.length })} <HelpTip text={text("ask.party.asks.tip")} article="andere-voorwaarden" />
      </p>
      {terms.map((tm, i) => (
        <div key={i} className="mt-1.5">
          <TermsSummary terms={tm.values} density="line" />
          {tm.note && <p className="m-0 mt-1 text-text-secondary [overflow-wrap:anywhere]">{tm.note}</p>}
        </div>
      ))}
      {canDecide && (
        <div className="mt-3 flex flex-wrap gap-2">
          <Button size="sm" variant="primary" loading={busy === "yes"} disabled={busy !== null} onClick={() => void decide(true)}>
            {text("ask.party.asks.yes")}
          </Button>
          <Button size="sm" loading={busy === "no"} disabled={busy !== null} onClick={() => void decide(false)}>
            {text("ask.party.asks.no")}
          </Button>
        </div>
      )}
    </div>
  );
}
