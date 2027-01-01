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
import type { Planning, PlanningShift } from "~/modules/projects/planning";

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
  const days = (person: BoardPerson) => yesDays(person, shiftOf);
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

/** One shift he said yes to: its day (with the shift when he said yes to two on one day), whether he stands on it, other times. */
interface YesDay {
  shiftId: string;
  label: string;
  on: boolean;
  times: { from: string; to: string } | null;
}

function yesDays(person: BoardPerson, shiftOf: Map<string, PlanningShift>): YesDay[] {
  // The shifts he said yes to, and the shifts he stands on: a block for every place, so the blocks and Op N agree.
  const shifts = [...new Set([...person.entries.map((e) => e.shiftId), ...person.places.map((p) => p.shiftId)])]
    .map((id) => shiftOf.get(id))
    .filter((s) => s !== undefined)
    .sort((a, b) => (a.startsAt < b.startsAt ? -1 : 1));
  const perDay = new Map<string, number>();
  for (const s of shifts) perDay.set(s.day, (perDay.get(s.day) ?? 0) + 1);
  return shifts.map((s) => {
    const own = person.entries.find((e): e is CanYes => e.kind === "yes" && e.shiftId === s.id && !!e.startsAt && !!e.endsAt);
    const times =
      own?.startsAt && own.endsAt && (own.startsAt !== s.startsAt || own.endsAt !== s.endsAt)
        ? { from: shiftTimeOf(own.startsAt), to: shiftTimeOf(own.endsAt) }
        : null;
    return {
      shiftId: s.id,
      label: (perDay.get(s.day) ?? 0) > 1 ? `${formatShortDay(s.day)} ${s.name.toLocaleLowerCase("nl")}` : formatShortDay(s.day),
      on: person.places.some((p) => p.shiftId === s.id),
      times,
    };
  });
}

function PersonRow({ person, days, canEdit, flash, onDrag }: { person: BoardPerson; days: YesDay[]; canEdit: boolean; flash: boolean; onDrag: (d: Dragged | null) => void }) {
  const text = useText();
  const until = yesUntil(person);
  return (
    <Row
      name={person.name}
      on={person.places.length}
      flash={flash}
      rowKey={person.key}
      drag={canEdit ? text("team.board.whoCan.drag", { name: person.name }) : null}
      onDrag={(on) => onDrag(on ? { kind: "person", person } : null)}
    >
      <ul data-board-yesdays="" className="m-0 mt-1 flex list-none flex-wrap gap-1 p-0">
        {days.map((d) => (
          <li
            key={d.shiftId}
            data-on={d.on ? "" : undefined}
            aria-label={text(d.on ? "team.board.whoCan.day.on" : "team.board.whoCan.day.free", { day: d.label })}
            title={d.label}
            className={cx(
              "inline-flex h-[22px] max-w-full min-w-0 items-center rounded-sm border px-1.5 text-[11.5px] leading-none",
              d.on ? "border-interactive bg-interactive text-on-interactive" : "border-dashed border-interactive/60 bg-surface text-text-secondary",
            )}
          >
            <span className="truncate">{d.label}</span>
          </li>
        ))}
      </ul>
      {days
        .filter((d) => d.times)
        .map((d) => (
          <div key={d.shiftId} className="mt-1 text-[12px] leading-4 text-text-muted">
            {text("team.board.whoCan.otherTimes", { day: d.label, from: d.times!.from, to: d.times!.to })}
          </div>
        ))}
      {until && <div className="mt-1 text-[12px] leading-4 text-text-muted">{text("team.board.whoCan.until", { date: formatShortDay(until) })}</div>}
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
        <div className="flex min-h-8 items-center gap-2">
          <div className="min-w-0 flex-1 truncate text-[13px] leading-5 font-strong">{name}</div>
          <Pill tone={on > 0 ? "brand" : "neutral"}>{on > 0 ? text("team.board.whoCan.on", { count: on }) : text("team.board.whoCan.none")}</Pill>
        </div>
        {children}
      </div>
    </div>
  );
}
