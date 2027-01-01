// The two menus of a place in Inplannen (O.50, proef bedrijf/project-inplannen.html, ARCHITECTUUR 3.197). PickMenu
// on an open place: who said yes on that shift and role, and your own people. SlotMenu on someone on a place: vast
// maken, another role, other shifts in Uitvragen, his panel, Van deze plek halen while voorlopig (no message), and
// Afmelden (always a message). Intrekken is not here: that is Uitvragen.
import { Link } from "react-router";
import "~/core/i18n/projects";
import { formatShortDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { Avatar, Button, cx, focusRing } from "~/core/ui";
import type { CanEntry } from "~/modules/asks";
import { type BoardPerson, type BoardPlace, canFirm, isFirm } from "~/modules/projects/board";
import { BoardMenu, BoardMenuItem } from "~/modules/projects/components/team/BoardMenu";
import type { TeamPerson } from "~/modules/projects/team";

export interface PickMenuProps {
  place: BoardPlace;
  anchor: HTMLElement;
  roleName: string;
  yes: Array<{ person: BoardPerson; entry: CanEntry }>;
  staff: Array<{ memberId: string; name: string }>;
  askHref: string;
  onYes: (entry: CanEntry) => void;
  onStaff: (memberId: string, name: string) => void;
  onClose: () => void;
}

export function PickMenu({ place, anchor, roleName, yes, staff, askHref, onYes, onStaff, onClose }: PickMenuProps) {
  const text = useText();
  return (
    <BoardMenu
      anchor={anchor}
      onClose={onClose}
      width={300}
      title={text("team.board.pick.title", { day: formatShortDay(place.shift.day), shift: place.shift.name })}
      sub={text("team.board.pick.sub", { role: roleName })}
    >
      <div data-board-pick="" className="flex max-h-[320px] flex-col overflow-y-auto">
        {yes.map(({ person, entry }) => (
          <BoardMenuItem key={person.key} onSelect={() => onYes(entry)}>
            <Avatar name={person.name} size="sm" />
            <span className="min-w-0 flex-1">
              <span className="block truncate font-strong">{person.name}</span>
              <span className="block text-[12px] leading-4 text-text-muted">
                {entry.kind === "crew"
                  ? text("team.board.slot.via", { name: entry.supplierName })
                  : text("team.board.pick.until", { date: formatShortDay(entry.validUntil) })}
              </span>
            </span>
          </BoardMenuItem>
        ))}
        {yes.length <= 1 && (
          <p className="m-0 flex flex-wrap items-center gap-2 px-2.5 py-2 text-[12.5px] leading-5 text-text-secondary">
            {text("team.board.pick.none")}
            <Button size="sm" variant="ghost" href={askHref}>
              {text("team.plan.ask.action")}
            </Button>
          </p>
        )}
        {staff.length > 0 && (
          <>
            <div className="px-2.5 pt-2 pb-1 text-[12px] leading-4 font-strong text-text-secondary">{text("team.board.pick.staff")}</div>
            {staff.map((s) => (
              <BoardMenuItem key={s.memberId} onSelect={() => onStaff(s.memberId, s.name)}>
                <Avatar name={s.name} size="sm" />
                <span className="min-w-0 flex-1 truncate font-strong">{s.name}</span>
              </BoardMenuItem>
            ))}
          </>
        )}
      </div>
    </BoardMenu>
  );
}

export interface SlotMenuProps {
  person: TeamPerson;
  place: BoardPlace;
  anchor: HTMLElement;
  /** His places on this project that are not vast yet. */
  notFirm: number;
  /** All his places on this project: Afmelden voor al zijn shifts. */
  all: number;
  canRole: boolean;
  askHref: string | null;
  /** A hired zzp'er: his panel with his shifts and job (Herinner, Bericht sturen, Annuleren). */
  onOpen?: () => void;
  onFirm: () => void;
  onFirmAll: () => void;
  onRole: () => void;
  /** Van deze plek halen: only while voorlopig, without a message. */
  onOff: () => void;
  onSignOff: () => void;
  onSignOffAll: () => void;
  onClose: () => void;
}

export function SlotMenu(props: SlotMenuProps) {
  const text = useText();
  const { person, place, anchor, notFirm } = props;
  const firm = isFirm(person);
  const where = { day: formatShortDay(place.shift.day), shift: place.shift.name };
  return (
    <BoardMenu
      anchor={anchor}
      onClose={props.onClose}
      title={person.name ?? ""}
      sub={text(firm ? "team.board.menu.state.firm" : "team.board.menu.state.tentative", where)}
    >
      <div data-board-slotmenu="" className="flex flex-col">
        {canFirm(person) && <BoardMenuItem onSelect={props.onFirm}>{text("team.board.menu.firm")}</BoardMenuItem>}
        {notFirm >= 2 && <BoardMenuItem onSelect={props.onFirmAll}>{text("team.board.menu.firmAll", { count: notFirm })}</BoardMenuItem>}
        {props.canRole && <BoardMenuItem onSelect={props.onRole}>{text("team.slot.role")}</BoardMenuItem>}
        {props.askHref && (
          <Link
            to={props.askHref}
            role="menuitem"
            className={cx("flex w-full items-center rounded-md px-2.5 py-2 text-[13px] leading-5 text-text-primary no-underline hover:bg-surface-sunken", focusRing)}
          >
            {text("team.board.menu.ask")}
          </Link>
        )}
        {props.onOpen && <BoardMenuItem onSelect={props.onOpen}>{text("team.person.open")}</BoardMenuItem>}
        {!firm && (
          <BoardMenuItem divider onSelect={props.onOff}>
            {text("team.board.menu.off")}
          </BoardMenuItem>
        )}
        <BoardMenuItem danger divider={firm} onSelect={props.onSignOff}>
          {text("team.board.menu.signOff")}
        </BoardMenuItem>
        {props.all >= 2 && (
          <BoardMenuItem danger onSelect={props.onSignOffAll}>
            {text("team.board.menu.signOffAll", { count: props.all })}
          </BoardMenuItem>
        )}
      </div>
    </BoardMenu>
  );
}
