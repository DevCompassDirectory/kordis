import { Check, Copy, MessageSquare } from "lucide-react";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import { cx } from "~/core/ui";
import { MiniBoard } from "~/site/examples/MiniBoard";
import { SiteWindow } from "~/site/examples/SiteWindow";
import { eProject } from "~/site/examples/fixtures";
import { Avatar } from "~/site/pages/home/Avatar";
import { calendar, chat, crewAsk, review, reuse, staff } from "./fixtures";

const row = "flex min-w-0 items-center gap-3 border-t border-border-faint py-3 first:border-t-0";
const label = "text-[12px] font-semibold text-text-muted";

/** Een project hergebruiken: last year's project as the start of this year's, with a new date. */
export function ReuseWindow() {
  const text = useText();
  return (
    <SiteWindow title={text("site.planning.win.reuse.title")} side="projects">
      <p className={cx(label, "m-0")}>{text("site.planning.win.reuse.from")}</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div className="rounded-[10px] bg-surface-sunken p-3">
          <p className={cx(label, "m-0 mb-2")}>{text("site.planning.win.reuse.roles")}</p>
          <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0">
            {reuse.roles.map((role) => (
              <li
                key={role}
                className="flex items-center gap-1 rounded-full bg-surface px-2.5 py-1 text-[12.5px] font-semibold ring-1 ring-border-subtle ring-inset"
              >
                <Check aria-hidden="true" size={12} className="text-interactive" />
                {role}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-[10px] bg-surface-sunken p-3">
          <p className={cx(label, "m-0 mb-2")}>{text("site.planning.win.reuse.days")}</p>
          <p className="m-0 flex items-center gap-1.5 text-[13.5px] font-semibold">
            <Copy aria-hidden="true" size={13} className="text-interactive" />
            {text("site.planning.win.reuse.count")}
          </p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-3 border-t border-border-faint pt-4">
        <div>
          <p className={cx(label, "m-0")}>{text("site.planning.win.reuse.date")}</p>
          <p className="m-0 mt-1 rounded-[8px] px-3 py-2 text-[14px] font-semibold ring-1 ring-border-default ring-inset">{reuse.date}</p>
        </div>
        <span className="rounded-[8px] bg-interactive px-3.5 py-2 text-[13px] font-semibold text-on-interactive">{text("site.planning.win.reuse.make")}</span>
      </div>
    </SiteWindow>
  );
}

/** Eigen personeel: planned straight in, no inquiry and no dossier. */
export function StaffWindow() {
  const text = useText();
  return (
    <SiteWindow title={`${eProject.name} · ${text("site.planning.win.staff.title")}`}>
      {staff.map((person) => (
        <div key={person.name} className={row}>
          <Avatar name={person.name} tone="grey" />
          <div className="min-w-0 flex-1">
            <b className="block truncate font-semibold">{person.name}</b>
            <small className="block truncate text-[12px] text-text-muted">{person.role}</small>
            <small className="mt-0.5 block text-[12px] font-semibold text-interactive">{text("site.planning.win.staff.planned", { days: person.days })}</small>
          </div>
          <span className="flex-none rounded-full bg-surface-sunken px-2 py-0.5 text-[11.5px] font-semibold text-text-secondary">
            {text("site.planning.win.staff.tag")}
          </span>
        </div>
      ))}
    </SiteWindow>
  );
}

/** Crew aanvragen: the supplier sends names, the planner picks. */
export function CrewWindow() {
  const text = useText();
  return (
    <SiteWindow
      title={text("site.planning.win.crew.title", {
        supplier: crewAsk.supplier,
      })}
    >
      <p className="m-0 rounded-[10px] bg-surface-tint px-3 py-2.5 text-[13.5px] font-semibold text-interactive ring-1 ring-border-tint ring-inset">
        {text("site.planning.win.crew.ask", {
          count: crewAsk.count,
          role: crewAsk.role,
          day: crewAsk.day,
        })}
      </p>
      <p className={cx(label, "m-0 mt-4")}>{text("site.planning.win.crew.names", { supplier: crewAsk.supplier })}</p>
      {crewAsk.names.map((person) => (
        <div key={person.name} className={row}>
          <Avatar name={person.name} tone="blue" />
          <b className="min-w-0 flex-1 truncate font-semibold">{person.name}</b>
          <span
            className={cx(
              "flex-none rounded-[8px] px-2.5 py-1 text-[12px] font-semibold",
              person.picked ? "bg-interactive text-on-interactive" : "text-text-secondary ring-1 ring-border-default ring-inset",
            )}
          >
            {text(person.picked ? "site.planning.win.crew.picked" : "site.planning.win.crew.pick")}
          </span>
        </div>
      ))}
    </SiteWindow>
  );
}

/** Het planbord: the board of one week, as in the app. */
export function BoardWindow() {
  const text = useText();
  return (
    <SiteWindow title={text("site.planning.win.board.title")} side="board">
      <MiniBoard />
    </SiteWindow>
  );
}

/** Praten met het team: a chat per project, with the times and the place beside it. */
export function ChatWindow() {
  const text = useText();
  return (
    <SiteWindow title={`${eProject.name} · ${text("site.planning.win.chat.title")}`}>
      <p className="m-0 mb-3 flex items-center gap-1.5 rounded-[8px] bg-surface-sunken px-3 py-2 text-[12.5px] font-semibold text-text-secondary">
        <MessageSquare aria-hidden="true" size={13} />
        {text("site.planning.win.chat.info")}
      </p>
      <ol className="m-0 flex list-none flex-col gap-2.5 p-0">
        {chat.map((message) => (
          <li key={message.key} className={cx("flex max-w-[85%] gap-2", message.own && "flex-row-reverse self-end")}>
            {!message.own && <Avatar name={message.name} tone="blue" />}
            <div
              className={cx(
                "rounded-[14px] px-3 py-2 text-[13.5px] leading-[1.45]",
                message.own ? "rounded-br-[4px] bg-interactive text-on-interactive" : "rounded-bl-[4px] bg-surface-sunken text-text-primary",
              )}
            >
              {!message.own && <b className="block text-[12px] font-semibold text-text-secondary">{message.name}</b>}
              {text(message.key as TextKey)}
              <small className={cx("mt-0.5 block text-right text-[11px]", message.own ? "text-on-interactive/80" : "text-text-muted")}>{message.at}</small>
            </div>
          </li>
        ))}
      </ol>
    </SiteWindow>
  );
}

/** De eigen agenda: busy in his own calendar counts as not available; you never see why. */
export function CalendarWindow() {
  const text = useText();
  return (
    <SiteWindow title={text("site.planning.win.cal.title", { name: calendar.name })} side="agenda">
      <ol className="m-0 grid list-none grid-cols-7 gap-1 p-0">
        {calendar.days.map((day) => (
          <li key={day.day} className="min-w-0">
            <p className="m-0 mb-1 truncate text-center text-[11px] font-semibold text-text-muted">{day.day}</p>
            <div
              className={cx(
                "grid h-16 place-items-center rounded-[8px] px-0.5 text-center text-[10.5px] leading-tight font-semibold",
                "klus" in day
                  ? "bg-interactive text-on-interactive"
                  : day.busy
                    ? "bg-surface-sunken text-text-secondary"
                    : "ring-1 ring-border-faint ring-inset",
              )}
            >
              {"klus" in day ? (
                <span className="hidden sm:inline">{day.klus}</span>
              ) : day.busy ? (
                <span className="hidden sm:inline">{text("site.planning.win.cal.busy")}</span>
              ) : (
                ""
              )}
            </div>
          </li>
        ))}
      </ol>
      <ul className="m-0 mt-3 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-[12px] font-semibold text-text-secondary sm:hidden">
        <li className="flex items-center gap-1.5">
          <span aria-hidden="true" className="size-2.5 rounded-[3px] bg-interactive" />
          {eProject.name}
        </li>
        <li className="flex items-center gap-1.5">
          <span aria-hidden="true" className="size-2.5 rounded-[3px] bg-surface-sunken ring-1 ring-border-subtle ring-inset" />
          {text("site.planning.win.cal.busy")}
        </li>
      </ul>
      <p className="m-0 mt-3 text-[12.5px] text-text-muted">{text("site.planning.win.cal.note")}</p>
    </SiteWindow>
  );
}

/** Samen terugkijken: each side says something about the work; the zzp'er decides about his passport. */
export function ReviewWindow() {
  const text = useText();
  return (
    <SiteWindow title={text("site.planning.win.review.title")}>
      {[
        {
          who: review.company,
          key: "site.planning.win.review.company" as const,
          tone: "brand" as const,
        },
        {
          who: review.name,
          key: "site.planning.win.review.worker" as const,
          tone: "blue" as const,
        },
      ].map((item) => (
        <figure key={item.who} className={cx(row, "m-0 items-start")}>
          <Avatar name={item.who} tone={item.tone} />
          <div className="min-w-0 flex-1">
            <b className="block truncate text-[12.5px] font-semibold text-text-secondary">{item.who}</b>
            <blockquote className="m-0 mt-0.5 text-[14px] leading-[1.5] text-text-primary">{text(item.key)}</blockquote>
          </div>
        </figure>
      ))}
      <p className="m-0 mt-3 rounded-[8px] bg-surface-sunken px-3 py-2 text-[12.5px] font-semibold text-text-secondary">
        {text("site.planning.win.review.passport", { name: review.short })}
      </p>
    </SiteWindow>
  );
}
