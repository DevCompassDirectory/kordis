// Wie kan in Inplannen (O.50, proef bedrijf/project-inplannen.html): everyone who said yes, per supplier and Zelf,
// with the shifts he said yes to, until when his yes holds and on how many places he stands (Op N). Then your own
// people, who can go on any shift (ARCHITECTUUR 3.196). Who asks other terms stands apart with Antwoorden: nobody
// plans him before the answer in Uitvragen (0120). A row is dragged onto an open place; someone dragged from a place
// and let go here goes off it, as Van de plek halen.
import { type DragEvent, type ReactNode, useState } from "react";
import "~/core/i18n/projects";
import { formatShortDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { shiftTimeOf } from "~/core/patterns";
import { Avatar, Button, Card, cx, InfoTip, Pill } from "~/core/ui";
import type { CanYes } from "~/modules/asks";
import { type BoardPerson, yesUntil } from "~/modules/projects/board";
import type { Planning } from "~/modules/projects/planning";

export interface BoardStaff {
  memberId: string;
  name: string;
  on: number;
}

export type Dragged = { kind: "person"; person: BoardPerson } | { kind: "staff"; staff: BoardStaff };

export interface WhoCanCardProps {
  plan: Planning;
  people: BoardPerson[];
  staff: BoardStaff[];
  asking: CanYes[];
  canEdit: boolean;
  /** Rows that light up after Toon ze. */
  flash: Set<string>;
  answerHref: (recipientId: string) => string;
  onDrag: (dragged: Dragged | null) => void;
  /** While someone is dragged from a place: his name, as Wie kan takes him off it when he is let go here. */
  dropOff: string | null;
  onDropOff: () => void;
}

export function WhoCanCard({ plan, people, staff, asking, canEdit, flash, answerHref, onDrag, dropOff, onDropOff }: WhoCanCardProps) {
  const text = useText();
  const [over, setOver] = useState(false);
  const suppliers = [...new Set(people.map((p) => p.supplier).filter((s): s is string => s !== null))].sort((a, b) => a.localeCompare(b, "nl"));
  const self = people.filter((p) => p.supplier === null);
  const shiftOf = new Map(plan.shifts.map((s) => [s.id, s]));
  const days = (person: BoardPerson) =>
    [...new Set(person.entries.map((e) => e.shiftId))]
      .map((id) => shiftOf.get(id))
      .filter((s) => s !== undefined)
      .sort((a, b) => (a.startsAt < b.startsAt ? -1 : 1))
      .map((s) => `${formatShortDay(s.day)} ${s.name.toLocaleLowerCase("nl")}`)
      .join(", ");
  const empty = people.length === 0 && staff.length === 0 && asking.length === 0;

  return (
    <Card as="h2" title={text("team.board.whoCan")} tip={<InfoTip text={text("team.board.whoCan.help")} />} flush>
      <div
        data-board-whocan=""
        data-drop-off={dropOff !== null ? (over ? "over" : "ok") : undefined}
        className={cx(
          "relative flex flex-col pb-1.5",
          dropOff !== null && "outline-2 -outline-offset-2 outline-dashed rounded-b-lg",
          dropOff !== null && (over ? "outline-interactive bg-interactive/5" : "outline-border-strong"),
        )}
        onDragOver={
          dropOff !== null
            ? (e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = "move";
                setOver(true);
              }
            : undefined
        }
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          if (dropOff !== null) onDropOff();
        }}
      >
        {dropOff !== null && (
          <p className="m-0 px-4 py-2.5 text-[13px] leading-5 font-strong text-interactive" aria-live="polite">
            {text("team.board.whoCan.dropOff", { name: dropOff })}
          </p>
        )}
        {empty && <p className="m-0 px-4 py-3.5 text-[13px] leading-5 text-text-secondary">{text("team.board.whoCan.empty")}</p>}
        {suppliers.map((supplier) => (
          <Group key={supplier} title={text("team.board.whoCan.via", { supplier })} tip={text("team.board.whoCan.via.help", { supplier })}>
            {people
              .filter((p) => p.supplier === supplier)
              .map((p) => (
                <PersonRow key={p.key} person={p} days={days(p)} canEdit={canEdit} flash={flash.has(p.key)} onDrag={onDrag} />
              ))}
          </Group>
        ))}
        {(self.length > 0 || asking.length > 0) && (
          <Group title={text("team.board.whoCan.self")}>
            {self.map((p) => (
              <PersonRow key={p.key} person={p} days={days(p)} canEdit={canEdit} flash={flash.has(p.key)} onDrag={onDrag} />
            ))}
            {[...new Map(asking.map((a) => [a.recipientId, a])).values()].map((a) => (
              <div key={a.recipientId} data-board-asking="" className="flex items-center gap-2.5 px-4 py-2.5">
                <Avatar name={a.name} size="md" />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13px] leading-5 font-strong">{a.name}</div>
                  <div className="text-[12px] leading-4 text-text-muted">{text("team.board.whoCan.asking")}</div>
                </div>
                <Button size="sm" variant="ghost" href={answerHref(a.recipientId)}>
                  {text("team.board.whoCan.answer")}
                </Button>
              </div>
            ))}
          </Group>
        )}
        {staff.length > 0 && (
          <Group title={text("team.board.whoCan.staff")}>
            {staff.map((s) => (
              <Row key={s.memberId} name={s.name} on={s.on} drag={canEdit ? text("team.board.whoCan.drag", { name: s.name }) : null} onDrag={(on) => onDrag(on ? { kind: "staff", staff: s } : null)} />
            ))}
          </Group>
        )}
      </div>
    </Card>
  );
}

function Group({ title, tip, children }: { title: string; tip?: string; children: ReactNode }) {
  return (
    <div className="border-t border-border-faint first:border-t-0">
      <div className="flex items-center gap-1.5 px-4 pt-3 pb-1 text-[11px] leading-4 font-strong tracking-[0.04em] text-text-muted uppercase">
        {title}
        {tip && <InfoTip text={tip} />}
      </div>
      {children}
    </div>
  );
}

function PersonRow({ person, days, canEdit, flash, onDrag }: { person: BoardPerson; days: string; canEdit: boolean; flash: boolean; onDrag: (d: Dragged | null) => void }) {
  const text = useText();
  const until = yesUntil(person);
  const times = person.entries.find((e) => e.kind === "yes" && e.startsAt && e.endsAt) as CanYes | undefined;
  return (
    <Row
      name={person.name}
      on={person.places.length}
      flash={flash}
      rowKey={person.key}
      drag={canEdit ? text("team.board.whoCan.drag", { name: person.name }) : null}
      onDrag={(on) => onDrag(on ? { kind: "person", person } : null)}
    >
      <div className="text-[12px] leading-4 text-text-muted">{text("team.board.whoCan.yesOn", { days })}</div>
      {until && <div className="text-[12px] leading-4 text-text-muted">{text("team.board.whoCan.until", { date: formatShortDay(until) })}</div>}
      {times?.startsAt && times.endsAt && (
        <div className="text-[12px] leading-4 text-text-muted">{text("team.board.period", { from: shiftTimeOf(times.startsAt), to: shiftTimeOf(times.endsAt) })}</div>
      )}
    </Row>
  );
}

function Row({
  name,
  on,
  drag,
  onDrag,
  flash = false,
  rowKey,
  children,
}: {
  name: string;
  on: number;
  /** The label for dragging, or null when nothing may change. */
  drag: string | null;
  onDrag: (on: boolean) => void;
  flash?: boolean;
  rowKey?: string;
  children?: ReactNode;
}) {
  const text = useText();
  return (
    <div
      data-board-cand={rowKey ?? ""}
      draggable={drag !== null}
      aria-label={drag ?? undefined}
      onDragStart={
        drag
          ? (e: DragEvent) => {
              e.dataTransfer.effectAllowed = "copy";
              e.dataTransfer.setData("text/plain", name);
              onDrag(true);
            }
          : undefined
      }
      onDragEnd={drag ? () => onDrag(false) : undefined}
      className={cx(
        "flex items-start gap-2.5 px-4 py-2.5 transition-colors duration-300",
        drag && "cursor-grab active:cursor-grabbing",
        flash && "bg-interactive-subtle",
      )}
    >
      {drag && (
        <span aria-hidden="true" className="mt-1.5 text-[11px] leading-none tracking-[-2px] text-text-muted select-none">
          ⋮⋮
        </span>
      )}
      <Avatar name={name} size="md" />
      <div className="min-w-0 flex-1">
        <div className="truncate text-[13px] leading-5 font-strong">{name}</div>
        {children}
      </div>
      <Pill tone={on > 0 ? "brand" : "neutral"}>{on > 0 ? text("team.board.whoCan.on", { count: on }) : text("team.board.whoCan.none")}</Pill>
    </div>
  );
}
