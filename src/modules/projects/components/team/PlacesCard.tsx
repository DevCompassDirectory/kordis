// Plekken in Inplannen (O.50, proef bedrijf/project-inplannen.html): per shift and role its places. Vast is full
// purple, voorlopig a dashed edge with a grey label, an open place a dashed grey button. Twee keer ingepland is
// outlined dark grey with the word Twee keer, never red (ARCHITECTUUR 3.147). While someone is dragged only the
// places he said yes to light up. A click on an open place opens who said yes; a click on someone opens his menu.
import { type DragEvent, useState } from "react";
import "~/core/i18n/projects";
import { formatShortDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { shiftTimeOf } from "~/core/patterns";
import { Avatar, Card, cx, focusRing, InfoTip, Pill } from "~/core/ui";
import { type BoardPlace, type BoardTally, isFirm, isTwice } from "~/modules/projects/board";
import { personSlot, type TeamPerson } from "~/modules/projects/team";

/** Someone you just put on a place, shown at once while it is saved (O.50): the save and the new planning take a moment. */
export interface PendingPlace {
  key: string;
  shiftId: string;
  roleId: string;
  name: string;
}

export interface PlacesCardProps {
  places: BoardPlace[];
  pending: PendingPlace[];
  tally: BoardTally;
  roleNames: Map<string, string>;
  canEdit: boolean;
  /** Via whom someone comes: his supplier, or the zzp'er who took him along. */
  viaOf: (person: TeamPerson) => string | null;
  onOpen: (place: BoardPlace, anchor: HTMLElement) => void;
  onPerson: (person: TeamPerson, place: BoardPlace, anchor: HTMLElement) => void;
  onOver: (place: BoardPlace) => void;
  /** While someone is dragged: whether he may come on this place. Null when nobody is dragged. */
  dropOk: ((place: BoardPlace) => boolean) | null;
  onDrop: (place: BoardPlace) => void;
  /** Anyone on a place can be dragged back to Wie kan; own people also from place to place. */
  onDragPerson: (person: TeamPerson, place: BoardPlace | null) => void;
}


export function PlacesCard(props: PlacesCardProps) {
  const text = useText();
  const { places, tally } = props;
  const period = (from: string, to: string) => text("team.board.period", { from, to });
  const first = places[0]?.shift.day;
  const last = places.at(-1)?.shift.day;
  return (
    <Card
      as="h2"
      title={text("team.board.places")}
      tip={props.canEdit ? <InfoTip text={text("team.board.lead")} /> : undefined}
      count={first && last ? (first === last ? formatShortDay(first) : period(formatShortDay(first), formatShortDay(last))) : undefined}
      action={
        <span data-board-tally="" className="text-[12.5px] leading-4 text-text-secondary tabular-nums">
          {text("team.board.tally", { ...tally })}
        </span>
      }
      flush
    >
      <div className="flex flex-wrap items-center gap-4 border-b border-border-faint px-4 py-2.5 text-[12px] leading-4 text-text-secondary">
        <Legend kind="firm" label={text("team.board.legend.firm")} />
        <Legend kind="tentative" label={text("team.board.legend.tentative")} />
        <Legend kind="open" label={text("team.board.legend.open")} />
        <InfoTip text={text("team.board.legend.help")} />
      </div>
      <div className="flex flex-col divide-y divide-border-faint">
        {places.map((place) => (
          <PlaceRow key={`${place.shift.id}|${place.roleId}`} place={place} {...props} />
        ))}
      </div>
    </Card>
  );
}

function Legend({ kind, label }: { kind: "firm" | "tentative" | "open"; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <i
        aria-hidden="true"
        className={cx(
          "inline-block h-3 w-[22px] rounded-full",
          kind === "firm" && "bg-interactive",
          kind === "tentative" && "border border-dashed border-interactive/60 bg-surface",
          kind === "open" && "border border-dashed border-border-default bg-surface-sunken",
        )}
      />
      {label}
    </span>
  );
}

function PlaceRow({ place, pending, roleNames, canEdit, viaOf, onOpen, onPerson, onOver, dropOk, onDrop, onDragPerson }: PlacesCardProps & { place: BoardPlace }) {
  const text = useText();
  const { shift } = place;
  const coming = pending.filter((p) => p.shiftId === shift.id && p.roleId === place.roleId);
  const open = Math.max(0, place.open - coming.length);
  const role = roleNames.get(place.roleId) ?? "";
  return (
    <div data-board-place={`${shift.id}|${place.roleId}`} className="px-4 py-3.5 max-sm:px-3">
      <h3 className="m-0 mb-2.5 flex flex-wrap items-baseline gap-x-2 text-[13.5px] leading-5 font-strong text-text-primary">
        {formatShortDay(shift.day)} · {shift.name}
        <small className="text-[12px] font-normal text-text-muted">
          {text("team.board.shift", {
            time: text("team.board.period", { from: shiftTimeOf(shift.startsAt), to: shiftTimeOf(shift.endsAt) }),
            role,
            count: place.need,
          })}
        </small>
        {place.over > 0 && canEdit && (
          <button
            type="button"
            onClick={() => onOver(place)}
            className={cx("ml-auto cursor-pointer text-[12px] font-strong text-text-secondary underline underline-offset-2", focusRing)}
          >
            {text("team.board.over", { count: place.over })}
          </button>
        )}
      </h3>
      <div className="flex flex-wrap gap-2">
        {place.people.map((p) => (
          <PersonSlot
            key={p.id}
            person={p}
            via={viaOf(p)}
            canEdit={canEdit}
            onOpen={(el) => onPerson(p, place, el)}
            onDrag={canEdit ? (on) => onDragPerson(p, on ? place : null) : undefined}
          />
        ))}
        {coming.map((p) => (
          <span
            key={p.key}
            data-board-slot="pending"
            aria-busy="true"
            className="inline-flex min-h-[34px] max-w-full animate-pulse items-center gap-2 rounded-full border border-dashed border-interactive/60 bg-surface py-1 pr-1.5 pl-1.5 text-[13px] leading-5 text-text-primary"
          >
            <Avatar name={p.name} size="sm" />
            <span className="min-w-0 truncate">{p.name}</span>
            <Pill>{text("team.board.slot.tentative")}</Pill>
          </span>
        ))}
        {canEdit &&
          Array.from({ length: open }, (_, i) => (
            <OpenSlot
              key={i}
              label={text("team.board.slot.openLabel", { shift: `${formatShortDay(shift.day)} ${shift.name}` })}
              state={dropOk ? (dropOk(place) ? "ok" : "no") : null}
              onOpen={(el) => onOpen(place, el)}
              onDrop={() => onDrop(place)}
            />
          ))}
        {!canEdit &&
          Array.from({ length: open }, (_, i) => (
            <span key={i} className="inline-flex min-h-[34px] items-center rounded-full border border-dashed border-border-default bg-surface-sunken px-3 text-[13px] text-text-muted">
              {text("team.board.legend.open")}
            </span>
          ))}
      </div>
    </div>
  );
}

function PersonSlot({
  person,
  via,
  canEdit,
  onOpen,
  onDrag,
}: {
  person: TeamPerson;
  via: string | null;
  canEdit: boolean;
  onOpen: (el: HTMLElement) => void;
  onDrag?: (on: boolean) => void;
}) {
  const text = useText();
  const firm = isFirm(person);
  const twice = isTwice(person);
  const state = personSlot(person);
  const asked = state === "invited" || state === "requested";
  const name = person.name ?? "";
  const word = firm ? text("team.board.slot.firm") : asked && state ? text(`status.slot.${state}`) : text("team.board.slot.tentative");
  const own =
    person.startsAt && person.endsAt
      ? text("team.board.period", { from: shiftTimeOf(person.startsAt), to: shiftTimeOf(person.endsAt) })
      : null;
  const content = (
    <>
      <Avatar name={name} size="sm" />
      <span className="min-w-0 truncate">{name}</span>
      {via && <span className={cx("text-[12px] whitespace-nowrap", firm ? "text-on-interactive/80" : "text-text-muted")}>{text("team.board.slot.via", { name: via })}</span>}
      {own && <span className={cx("text-[12px] whitespace-nowrap", firm ? "text-on-interactive/80" : "text-text-muted")}>{own}</span>}
      {twice && <Pill className="border-text-secondary bg-surface text-text-primary">{text("team.board.slot.twice")}</Pill>}
      {firm ? (
        <span className="inline-flex h-[22px] items-center rounded-sm bg-white/20 px-2.5 text-[12.5px] font-strong whitespace-nowrap">{word}</span>
      ) : (
        <Pill>{word}</Pill>
      )}
    </>
  );
  const classes = cx(
    "inline-flex min-h-[34px] max-w-full items-center gap-2 rounded-full py-1 pr-1.5 pl-1.5 text-[13px] leading-5",
    firm ? "border border-interactive bg-interactive text-on-interactive" : "border border-dashed border-interactive/60 bg-surface text-text-primary",
    twice && "border-solid border-text-secondary",
  );
  if (!canEdit)
    return (
      <span data-board-slot={firm ? "firm" : "tentative"} className={classes}>
        {content}
      </span>
    );
  return (
    <button
      type="button"
      data-board-slot={firm ? "firm" : "tentative"}
      draggable={onDrag !== undefined}
      onDragStart={onDrag ? (e: DragEvent) => { e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", person.id); onDrag(true); } : undefined}
      onDragEnd={onDrag ? () => onDrag(false) : undefined}
      onClick={(e) => onOpen(e.currentTarget)}
      className={cx(classes, "cursor-pointer text-left", focusRing)}
    >
      {content}
    </button>
  );
}

function OpenSlot({ label, state, onOpen, onDrop }: { label: string; state: "ok" | "no" | null; onOpen: (el: HTMLElement) => void; onDrop: () => void }) {
  const text = useText();
  const [over, setOver] = useState(false);
  return (
    <button
      type="button"
      aria-label={label}
      data-board-open={state ?? ""}
      onClick={(e) => onOpen(e.currentTarget)}
      onDragOver={(e) => {
        if (state === null) return;
        e.preventDefault();
        if (state === "ok") setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        onDrop();
      }}
      className={cx(
        "inline-flex min-h-[34px] cursor-pointer items-center rounded-full border border-dashed px-3 text-[13px] leading-5",
        state === null && "border-border-default bg-surface-sunken text-text-muted hover:border-interactive hover:bg-surface hover:text-interactive",
        state === "ok" && "border-solid border-interactive bg-surface text-interactive",
        state === "no" && "cursor-not-allowed border-border-default bg-surface-sunken text-text-muted opacity-35",
        over && "bg-interactive-subtle",
        focusRing,
      )}
    >
      {text("team.board.slot.open")}
    </button>
  );
}
