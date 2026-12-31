// One row in Wie vraag je (J16, O.49b, as in the proef): a tick and the name, open the shifts of his role with Vrij or
// Bezet, or how many people per shift for someone with people. Who was asked already says so, with his answer, and
// gets only what is new. A zzp'er who also has people has both parts. A clash never says why, nor for whom.
import "~/core/i18n/ask";
import { useState } from "react";
import { HelpTip } from "~/core/content/HelpTip";
import { formatMoney, formatShortDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { AccordionItem, Avatar, Checkbox, cx, Pill } from "~/core/ui";
import { answerWord, type NetWorker, type Party, type Place, shortName } from "~/modules/asks/asks";
import { Answer, AnswerWordsTip, AskShiftList } from "~/modules/asks/components/AskParty";
import { ComposeCrew } from "~/modules/asks/components/ComposeCrew";
import { answerDot, answerKey, freeWord } from "~/modules/asks/components/shiftAnswer";
import { type Asked, type AskForm, freshPlaces, isChosen, pick, placesFor, unpick } from "~/modules/asks/compose";

export interface ComposePartyProps {
  party: Party;
  projectId: string;
  /** Every place of the project, also a filled one: for what was asked already. */
  all: Place[];
  /** The places that can be asked for. */
  places: Place[];
  roleNames: Map<string, string>;
  asked: Asked;
  focus: string[] | null;
  form: AskForm;
  /** The form with only what can go. */
  live: AskForm;
  onChange: (form: AskForm) => void;
}

export function ComposeParty({ party, projectId, all, places, roleNames, asked, focus, form, live, onChange }: ComposePartyProps) {
  const text = useText();
  const { worker: w, supplier: s } = party;
  // The crew is read once the row was open.
  const [seen, setSeen] = useState(focus !== null);
  const had = w ? asked.workers.get(w.connectionId) : undefined;
  const hadCrew = s ? asked.crews.get(s.supplierConnectionId) : undefined;
  const wasAsked = Boolean(had?.size || hadCrew?.size);
  const chosen = isChosen(party, live);
  const on = w ? (live.workers[w.connectionId] ?? []) : [];
  const count = s ? Object.values(live.crews[s.supplierConnectionId]?.counts ?? {}).reduce((n, x) => n + x, 0) : 0;
  // Of his roles, and what is ticked in a concept from before his roles were known.
  const fresh = w ? freshPlaces(w, places, asked) : [];
  const mine = w ? placesFor(w.roleIds, fresh).concat(fresh.filter((p) => w.roleIds.length > 0 && !w.roleIds.includes(p.roleId) && on.includes(p.key))) : [];
  const his = s ? placesFor(s.roleIds, places) : [];
  const roles = [...new Set([...(w?.roleIds ?? []), ...(s?.roleIds ?? [])])].flatMap((id) => roleNames.get(id) ?? []);
  const can = mine.length > 0 || his.length > 0;
  const meta = [
    roles.join(", "),
    wasAsked ? text("ask.who.onlyNew") : w ? <Agreement key="a" worker={w} /> : s?.people ? text("ask.crew.size", { count: s.people }) : null,
  ].filter(Boolean);
  const aside =
    count > 0 ? (
      <Pill tone="brand">{text("ask.crew.sum", { count })}</Pill>
    ) : (
      <span className="text-[13px] leading-5 text-text-secondary">
        {w?.booked && !s
          ? text("ask.who.booked")
          : mine.length > 0 && w
            ? text(...freeWord(mine.map((p) => ({ answer: answerOf(w, p) }))))
            : text("ask.who.none")}
      </span>
    );

  return (
    <AccordionItem
      title={
        <span data-compose-party={party.key} className="inline-flex max-w-full flex-wrap items-center gap-x-2">
          {party.name}
          {s && (
            <span className="inline-flex items-center gap-1.5">
              <Pill tone="brand">{text("ask.party.hasPeople")}</Pill>
              <HelpTip article="crew-leverancier" text={text("ask.party.hasPeople.tip", { name: party.name })} />
            </span>
          )}
          {wasAsked && (
            <span className="inline-flex items-center gap-1.5">
              <Pill tone="neutral">{text("ask.who.asked")}</Pill>
              <AnswerWordsTip />
            </span>
          )}
        </span>
      }
      meta={meta.length > 0 ? meta.flatMap((m, i) => (i > 0 ? [" · ", m] : [m])) : undefined}
      lead={
        <span className="flex items-center gap-3">
          <span className={bareBox}>
            <Checkbox
              name={`ask-${party.key}`}
              checked={chosen}
              disabled={!can && !chosen}
              onChange={(yes) => onChange(yes ? pick(party, places, asked, focus, form) : unpick(party, form))}
            >
              <span className="sr-only">{text("ask.who.choose", { name: party.name })}</span>
            </Checkbox>
          </span>
          <Avatar name={party.name} size="md" />
        </span>
      }
      leadSize="both"
      defaultOpen={focus !== null}
      onToggle={(isOpen) => isOpen && setSeen(true)}
      aside={aside}
    >
      {w && (
        <>
          {s && <PartHead>{text("ask.worker.self")}</PartHead>}
          <WorkerShifts
            worker={w}
            all={all}
            fresh={mine}
            had={had}
            on={on}
            focus={focus}
            onChange={(next) => onChange({ ...form, workers: { ...form.workers, [w.connectionId]: next } })}
          />
        </>
      )}
      {s && (
        <>
          {w && <PartHead className="mt-4">{text("ask.worker.withCrew")}</PartHead>}
          {(seen || count > 0) && (
            <ComposeCrew
              supplier={s}
              projectId={projectId}
              places={his}
              asked={hadCrew}
              focus={focus}
              choice={form.crews[s.supplierConnectionId] ?? { counts: {}, preferred: [] }}
              onChange={(choice) => onChange({ ...form, crews: { ...form.crews, [s.supplierConnectionId]: choice } })}
            />
          )}
        </>
      )}
    </AccordionItem>
  );
}

/** A tick without words beside it: takes away the room for them, so it stands in the middle. */
const bareBox = "-mt-[3px] -mr-2.5 flex-none";

const answerOf = (w: NetWorker, p: Place) => w.shifts.find((x) => x.shiftId === p.shiftId)?.answer ?? "unknown";

function PartHead({ children, className }: { children: string; className?: string }) {
  return <p className={cx("m-0 mb-2 text-[13px] leading-5 font-medium", className)}>{children}</p>;
}

/** Vaste afspraak with its price when it is one price, or that he gives his terms with his answer. */
function Agreement({ worker }: { worker: NetWorker }) {
  const text = useText();
  const agreements = (worker.agreements ?? []).filter((a) => worker.roleIds.length === 0 || worker.roleIds.includes(a.roleId));
  if (agreements.length === 0) return text("ask.who.noAgreement");
  const [first] = agreements;
  const one = first?.rateCents != null && first.rateUnit && agreements.every((a) => a.rateCents === first.rateCents && a.rateUnit === first.rateUnit);
  return (
    <>
      {text("ask.party.agreement")}
      {one && (
        <>
          {" · "}
          <span className="whitespace-nowrap">
            {text(first.rateUnit === "day" ? "ask.who.rate.day" : "ask.who.rate.hour", { amount: formatMoney(first.rateCents as number) })}
          </span>
        </>
      )}
    </>
  );
}

interface WorkerShiftsProps {
  worker: NetWorker;
  all: Place[];
  fresh: Place[];
  had: ReturnType<Asked["workers"]["get"]>;
  on: string[];
  focus: string[] | null;
  onChange: (on: string[]) => void;
}

function WorkerShifts({ worker: w, all, fresh, had, on, focus, onChange }: WorkerShiftsProps) {
  const text = useText();
  const name = shortName(w.name);
  const byKey = new Map(fresh.map((p) => [p.key, p]));
  const standsOn = new Set(w.shifts.filter((x) => x.onProject).map((x) => x.shiftId));
  const rows = all.filter((p) => byKey.has(p.key) || had?.has(p.key) || (standsOn.has(p.shiftId) && w.roleIds.includes(p.roleId)));
  const note = w.booked
    ? text("ask.worker.booked", { name })
    : fresh.length === 0 && had?.size
      ? text("ask.worker.allAsked", { name })
      : fresh.length > 0
        ? text("ask.worker.calendar")
        : null;
  return (
    <>
      {rows.length > 0 && (
        <AskShiftList
          rows={rows.map((p) => {
            const label = [formatShortDay(p.day), p.shiftName, p.roleName].filter(Boolean).join(", ");
            const answer = answerOf(w, p);
            return {
              key: p.key,
              place: p,
              hit: focus?.includes(p.key),
              // Asked and no answer yet says it once: Gevraagd, nog geen antwoord, without Al gevraagd before it.
              answer: had?.has(p.key) && answerWord(had.get(p.key)) === "none" ? (
                <Answer name={name} answer={undefined} place={p} />
              ) : had?.has(p.key) ? (
                <span className="flex flex-wrap items-center justify-end gap-x-1.5 text-text-secondary">
                  {text("ask.worker.asked")} · <Answer name={name} answer={had.get(p.key)} place={p} />
                </span>
              ) : !byKey.has(p.key) ? (
                <span className="text-text-secondary">{text("ask.worker.onShift")}</span>
              ) : (
                <>
                  <span data-answer={answer} className="inline-flex items-center gap-1.5 text-[13px] text-text-secondary">
                    <span aria-hidden="true" className={cx("size-[7px] flex-none rounded-full", answerDot[answer])} />
                    {text(answerKey[answer])}
                  </span>
                  <span className={bareBox}>
                    <Checkbox
                      name={`ask-${w.connectionId}-${p.key}`}
                      checked={on.includes(p.key)}
                      onChange={(yes) => onChange(yes ? [...on, p.key] : on.filter((k) => k !== p.key))}
                    >
                      <span className="sr-only">{text("ask.worker.ask", { name: w.name, shift: label })}</span>
                    </Checkbox>
                  </span>
                </>
              ),
            };
          })}
        />
      )}
      {note && <p className="m-0 mt-2.5 max-w-[600px] text-[13px] leading-5 text-text-secondary">{note}</p>}
    </>
  );
}
