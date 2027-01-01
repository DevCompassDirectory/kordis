// One party with people in Wie je vroeg (J16, O.49a, as in the proef): per shift how many you asked and how many names
// came, the names, and whom you like to see. Choosing who comes is in Inplannen.
import "~/core/i18n/ask";
import { HelpTip } from "~/core/content/HelpTip";
import { formatMomentDate } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { AccordionItem, Avatar, Pill } from "~/core/ui";
import { type AskSupplier, waitsForAnswer } from "~/modules/asks/asks";
import { AskShiftList, type AskPartyActions, PartyAside, PartyFoot, type PlaceOf } from "./AskParty";

export interface AskPartyCrewProps {
  supplier: AskSupplier;
  placeOf: PlaceOf;
  open: boolean;
  actions?: AskPartyActions;
}

export function AskPartyCrew({ supplier: s, placeOf, open, actions }: AskPartyCrewProps) {
  const text = useText();
  const names = s.names ?? [];
  const people = [...new Set(names.map((n) => n.name))];
  const rows = (s.counts ?? [])
    .filter((c) => c.total > 0 || c.unavailable > 0)
    .flatMap((c) => {
      const place = placeOf(c.shiftId, c.roleId);
      return place ? [{ c, place }] : [];
    })
    .sort((a, b) => (a.place.startsAt < b.place.startsAt ? -1 : 1));
  const asked = rows.reduce((n, r) => n + r.c.total, 0);
  const no = names.length === 0 && (s.state === "declined" || (asked === 0 && (s.unavailable ?? 0) > 0));
  const preferred = s.preferred ?? [];
  const note =
    names.length === 0 && s.remindedAt ? text("ask.party.reminded", { date: formatMomentDate(s.remindedAt) }) : text("ask.party.places", { count: asked });
  return (
    <AccordionItem
      title={
        <span data-ask-party={s.requestId} className="inline-flex max-w-full flex-wrap items-center gap-x-2">
          {s.name}
          <span className="inline-flex items-center gap-1.5">
            <Pill tone="brand">{text("ask.party.hasPeople")}</Pill>
            <HelpTip article="crew-leverancier" text={text("ask.party.hasPeople.tip", { name: s.name })} />
          </span>
        </span>
      }
      meta={[...new Set(rows.map((r) => r.place.roleName))].join(", ")}
      lead={<Avatar name={s.name} size="md" />}
      leadSize="avatar"
      defaultOpen={open}
      aside={
        <PartyAside
          pill={names.length > 0 ? text("ask.party.pill.names", { count: people.length }) : text(no ? "ask.party.pill.crewNo" : "ask.party.pill.none")}
          brand={names.length > 0}
          note={note}
        />
      }
    >
      <AskShiftList
        rows={rows.map(({ c, place }) => ({
          key: `${c.shiftId}|${c.roleId}`,
          place,
          answer: (
            <span>
              {[
                c.total > 0 && <span key="asked">{text("ask.party.crew.asked", { count: c.total })}</span>,
                (c.placed ?? 0) > 0 && (
                  <b key="placed" className="font-semibold">
                    {text("ask.party.crew.placed", { count: c.placed ?? 0 })}
                  </b>
                ),
                (c.placed ?? 0) > 0 && (
                  <span key="firm" className="text-text-secondary">
                    {text(c.firm === c.placed ? "ask.party.answer.assigned.firm" : "ask.party.answer.assigned.provisional")}
                  </span>
                ),
                !c.placed && c.filled > 0 && (
                  <b key="names" className="font-semibold">
                    {text("ask.party.crew.names", { count: c.filled })}
                  </b>
                ),
                c.unavailable > 0 && <span key="not">{text("ask.party.crew.not", { count: c.unavailable })}</span>,
              ]
                .filter(Boolean)
                .flatMap((part, i) => (i === 0 ? [part] : [" · ", part]))}
            </span>
          ),
        }))}
      />
      {(people.length > 0 || preferred.length > 0 || s.namesAsked) && (
        <p className="m-0 mt-3 max-w-[640px] text-[13px] leading-5 text-text-secondary">
          {people.length > 0 && `${text("ask.party.crew.sent", { names: people.join(", ") })} `}
          {people.length > 0 && names.length < asked && `${text("ask.party.crew.more", { name: s.name })} `}
          {preferred.length > 0 &&
            text("ask.party.crew.wished", {
              names: preferred.map((x) => text(x.sent ? "ask.party.crew.wished.sent" : "ask.party.crew.wished.open", { name: x.name })).join(", "),
            })}
          {s.namesAsked && <span data-names-asked="">{text("ask.party.crew.namesAsked")}</span>}
        </p>
      )}
      {actions && <PartyFoot remind={waitsForAnswer(s)} actions={actions} />}
    </AccordionItem>
  );
}
