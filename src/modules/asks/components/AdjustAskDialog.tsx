// Vraag aanpassen (J16, O.49a, as in the proef): for a zzp'er which shifts of his role you ask him for
// (update-ask-recipient), for a party with people how many per shift: more goes into the same request
// (add-crew-slots), fewer closes places without a name (withdraw-crew-slot). A shift he stands on cannot go off.
import "~/core/i18n/ask";
import { type ReactNode, useState } from "react";
import { HelpTip } from "~/core/content/HelpTip";
import { errorText } from "~/core/data/functionError";
import type { FunctionError } from "~/core/data/callFunction";
import { formatShortDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { Button, Checkbox, cx, InlineNotice, Modal, NumberInput, useToast } from "~/core/ui";
import {
  addAskPlaces,
  type AskRecipient,
  type AskSupplier,
  LINE_MAX,
  type Place,
  type ProjectAsk,
  shortName,
  updateAskRecipient,
  withdrawAskSlot,
} from "~/modules/asks/asks";
import type { PlaceOf } from "./AskParty";

interface Shared {
  placeOf: PlaceOf;
  onClose: () => void;
  onDone: () => void;
}
export type AskTarget = { ask: ProjectAsk; recipient: AskRecipient } | { supplier: AskSupplier };
export type AdjustAskDialogProps = Shared & { who: AskTarget };

export function AdjustAskDialog({ who, ...shared }: AdjustAskDialogProps) {
  return "supplier" in who ? <AdjustCrew supplier={who.supplier} {...shared} /> : <AdjustWorker {...who} {...shared} />;
}

const whenOf = (p: Place) => [formatShortDay(p.day), p.shiftName].filter(Boolean).join(" · ");

/** The window: the lead, the lines, what lapses, and at the bottom what the other hears. */
function Frame(props: {
  name: string;
  lead: string;
  news: string;
  failure: string | null;
  warning?: string | null;
  canSend: boolean;
  busy: boolean;
  onSend: () => void;
  onClose: () => void;
  children: ReactNode;
}) {
  const text = useText();
  return (
    <Modal
      open
      onClose={props.onClose}
      size="list"
      title={text("ask.adjust.title", { name: props.name })}
      tip={<HelpTip text={text("ask.adjust.tip")} />}
      footer={
        <>
          <Button onClick={props.onClose}>{text("common.cancel")}</Button>
          <Button variant="primary" disabled={!props.canSend} loading={props.busy} onClick={props.onSend}>
            {text("ask.adjust.send")}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-3.5">
        <p className="m-0 text-[13.5px] leading-5 text-text-secondary">{props.lead}</p>
        <ul className="m-0 list-none rounded-lg border border-border-subtle p-0 text-[13.5px] leading-5">{props.children}</ul>
        {props.warning && <InlineNotice variant="neutral" title={props.warning} />}
        {props.failure ? (
          <p role="alert" className="m-0 text-[13px] leading-5 text-danger-fg">
            {props.failure}
          </p>
        ) : (
          <p role="status" data-adjust-news="" className="m-0 text-[13px] leading-5 text-text-secondary">
            {props.news}
          </p>
        )}
      </div>
    </Modal>
  );
}

const row = "flex min-h-11 items-center justify-between gap-3 border-b border-border-faint px-3 py-2 last:border-b-0";

function useNews(name: string) {
  const text = useText();
  return (kind: "" | "Places", more: number, fewer: number) => {
    const add = more > 0 ? text(kind ? "ask.adjust.addPlaces" : "ask.adjust.add", { count: more }) : null;
    const off = fewer > 0 ? text(kind ? "ask.adjust.offPlaces" : "ask.adjust.off", { count: fewer }) : null;
    if (add && off) return text("ask.adjust.newsBoth", { name, add, off });
    const change = add ?? off;
    return change ? text("ask.adjust.news", { name, change }) : text("ask.adjust.same");
  };
}

function AdjustWorker({ ask, recipient: r, placeOf, onClose, onDone }: Shared & { ask: ProjectAsk; recipient: AskRecipient }) {
  const text = useText();
  const toast = useToast();
  const name = shortName(r.name);
  const news = useNews(name);
  const was = (index: number) => !r.skip.includes(index);
  // Only the shifts of the roles you ask him for.
  const roleIds = new Set(ask.items.filter((it) => was(it.index)).map((it) => it.roleId));
  const lines = ask.items.flatMap((it) => {
    const place = it.shiftId && roleIds.has(it.roleId) ? placeOf(it.shiftId, it.roleId) : undefined;
    return place ? [{ it, place }] : [];
  });
  const [on, setOn] = useState<Set<number>>(() => new Set(ask.items.filter((it) => was(it.index)).map((it) => it.index)));
  const [failure, setFailure] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const answerOf = (index: number) => r.answers.find((a) => a.index === index);
  const held = (index: number) => r.jobs.includes(index) || answerOf(index)?.state === "assigned";
  const added = lines.filter((l) => on.has(l.it.index) && !was(l.it.index));
  const removed = lines.filter((l) => !on.has(l.it.index) && was(l.it.index));
  const lapsing = removed.filter((l) => answerOf(l.it.index)?.answer === "yes" && answerOf(l.it.index)?.state === "open");
  const save = async () => {
    setBusy(true);
    setFailure(null);
    const result = await updateAskRecipient(
      r.recipientId,
      ask.items.filter((it) => on.has(it.index)).map((it) => it.id),
    );
    setBusy(false);
    if (!result.ok) {
      const e = errorText(result.error);
      setFailure(result.error.reason === "job" ? text("ask.adjust.job", { name }) : text(e.key, e.values));
      return;
    }
    toast.confirm(text("ask.adjust.done", { name }));
    onDone();
  };
  return (
    <Frame
      name={name}
      lead={text("ask.adjust.lead", { name, roles: [...new Set(lines.map((l) => l.place.roleName))].join(", ") })}
      news={on.size === 0 ? text("ask.adjust.none", { name }) : news("", added.length, removed.length)}
      warning={lapsing.length > 0 ? text("ask.adjust.lapse", { name, count: lapsing.length, shifts: lapsing.map((l) => whenOf(l.place)).join(", ") }) : null}
      failure={failure}
      canSend={on.size > 0 && added.length + removed.length > 0}
      busy={busy}
      onSend={() => void save()}
      onClose={onClose}
    >
      {lines.map(({ it, place }) => {
        const a = answerOf(it.index);
        const said = held(it.index)
          ? "ask.party.answer.assigned"
          : !was(it.index)
            ? "ask.party.answer.notAsked"
            : !a
              ? "ask.party.answer.none"
              : a.state === "lapsed"
                ? "ask.party.answer.lapsed"
                : a.state === "notThisTime"
                  ? "ask.party.answer.notThisTime"
                  : a.answer === "yes"
                    ? "ask.party.answer.yes"
                    : "ask.party.answer.no";
        return (
          <li key={it.id} data-adjust-line={it.id} className={row}>
            <Checkbox
              name={`adjust-${it.id}`}
              checked={on.has(it.index)}
              disabled={held(it.index)}
              onChange={(value) =>
                setOn((current) => {
                  const next = new Set(current);
                  if (value) next.add(it.index);
                  else next.delete(it.index);
                  return next;
                })
              }
            >
              <span className="sr-only">{text("ask.adjust.label", { name, shift: `${whenOf(place)}, ${place.roleName}` })}</span>
              <span aria-hidden="true">
                {whenOf(place)}
                {roleIds.size > 1 && <span className="text-text-secondary"> · {place.roleName}</span>}
              </span>
            </Checkbox>
            <span className="flex-none text-[13px] text-text-secondary">{text(said)}</span>
          </li>
        );
      })}
    </Frame>
  );
}

function AdjustCrew({ supplier: s, placeOf, onClose, onDone }: Shared & { supplier: AskSupplier }) {
  const text = useText();
  const toast = useToast();
  const news = useNews(s.name);
  const lines = (s.counts ?? [])
    .flatMap((c) => {
      const place = placeOf(c.shiftId, c.roleId);
      return place && (c.total > 0 || c.unavailable > 0) ? [{ c, place, key: place.key }] : [];
    })
    .sort((a, b) => (a.place.startsAt < b.place.startsAt ? -1 : 1));
  const roles = new Set(lines.map((l) => l.c.roleId)).size;
  const [counts, setCounts] = useState<Record<string, number>>(() => Object.fromEntries(lines.map((l) => [l.key, l.c.total])));
  const [failure, setFailure] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const diff = lines.map((l) => ({ ...l, by: (counts[l.key] ?? l.c.total) - l.c.total }));
  const more = diff.filter((d) => d.by > 0);
  const fewer = diff.filter((d) => d.by < 0);
  const fail = (error: FunctionError) => {
    const e = errorText(error);
    setFailure(text(e.key, e.values));
  };
  const save = async () => {
    if (!s.requestId) return;
    setBusy(true);
    setFailure(null);
    const results = [
      ...(more.length > 0
        ? [
            await addAskPlaces(
              s.requestId,
              more.map((d) => ({ shiftId: d.c.shiftId, roleId: d.c.roleId, count: d.by })),
            ),
          ]
        : []),
      ...(await Promise.all(fewer.flatMap((d) => d.c.openAssignments.slice(0, -d.by)).map((id) => withdrawAskSlot(id)))),
    ];
    setBusy(false);
    const failed = results.find((x) => !x.ok);
    if (failed && !failed.ok) return fail(failed.error);
    toast.confirm(text("ask.adjust.done", { name: s.name }));
    onDone();
  };
  return (
    <Frame
      name={s.name}
      lead={text("ask.adjust.lead.crew", { name: s.name })}
      news={news(
        "Places",
        more.reduce((n, d) => n + d.by, 0),
        fewer.reduce((n, d) => n - d.by, 0),
      )}
      failure={failure}
      canSend={more.length + fewer.length > 0}
      busy={busy}
      onSend={() => void save()}
      onClose={onClose}
    >
      {lines.map(({ c, place, key }) => {
        const min = c.total - c.openAssignments.length;
        const max = Math.min(LINE_MAX, c.total + Math.max(0, place.open));
        return (
          <li key={key} data-adjust-line={key} className={cx(row, "max-sm:flex-wrap")}>
            <span className="min-w-0">
              {whenOf(place)}
              {roles > 1 && <span className="text-text-secondary"> · {place.roleName}</span>}
              {c.filled > 0 && <span className="text-text-secondary"> · {text("ask.party.crew.names", { count: c.filled })}</span>}
            </span>
            <span role="group" aria-label={text("ask.adjust.count", { shift: whenOf(place) })} className="flex-none">
              <NumberInput
                name={`adjust-${key}`}
                look="stepper"
                stepperSize="row"
                value={counts[key] ?? c.total}
                min={min}
                max={max}
                onChange={(v) => setCounts((all) => ({ ...all, [key]: Math.max(min, Math.min(max, v ?? min)) }))}
              />
            </span>
          </li>
        );
      })}
    </Frame>
  );
}
