import type { ReactNode } from "react";
import { useText } from "~/core/i18n/useText";
import { cx } from "~/core/ui";
import { Avatar } from "./Avatar";
import { roleScreens as r } from "./fixtures";

export type Role = "planner" | "worker" | "crew" | "staff";

const send = "ml-auto rounded-lg bg-interactive px-[11px] py-[5px] text-[12.5px] font-semibold whitespace-nowrap text-on-interactive not-italic max-[560px]:ml-[42px]";
const sendGrey = "ml-auto rounded-lg bg-surface-sunken px-[11px] py-[5px] text-[12.5px] font-semibold whitespace-nowrap text-text-secondary not-italic max-[560px]:ml-[42px]";

function Win({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="overflow-hidden rounded-[14px] bg-surface shadow-window">
      <div className="flex items-center gap-1.5 border-b border-border-faint bg-surface-sunken px-3 py-[9px]">
        <i className="size-2 rounded-full bg-border-default" />
        <i className="size-2 rounded-full bg-border-default" />
        <i className="size-2 rounded-full bg-border-default" />
        <span className="ml-1.5 truncate text-[12px] font-semibold text-text-secondary">{title}</span>
      </div>
      <div className="flex flex-col gap-2 p-3.5">{children}</div>
    </div>
  );
}

function Phone({ name, label, children }: { name: string; label: string; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-[290px] rounded-[28px] bg-[#17152b] p-2.5 shadow-window">
      <div className="flex justify-between px-3 pt-1 pb-2 text-[11.5px] text-[#cfccdf]">
        <b className="font-semibold text-white">{name}</b>
        <span>{label}</span>
      </div>
      <div className="flex flex-col gap-[7px] rounded-[20px] bg-surface-ground p-3.5">{children}</div>
    </div>
  );
}

function Row({ name, tone, title, meta, dim, children }: { name: string; tone?: "brand" | "blue" | "grey"; title: string; meta: string; dim?: boolean; children?: ReactNode }) {
  return (
    <div className={cx("flex flex-wrap items-center gap-x-2.5 gap-y-2 rounded-[10px] bg-surface-sunken px-2.5 py-2 min-[561px]:flex-nowrap", dim && "opacity-60")}>
      <Avatar name={name} tone={tone} />
      <div className="min-w-0 max-[560px]:flex-[1_1_calc(100%-52px)]">
        <b className="block text-[13.5px] leading-[1.35] font-semibold">{title}</b>
        <small className="text-[12px] leading-[1.35] text-text-muted">{meta}</small>
      </div>
      {children}
    </div>
  );
}

function Day({ day, children, kind = "job" }: { day: string; children: ReactNode; kind?: "job" | "ours" | "free" }) {
  return (
    <div className="grid grid-cols-[46px_minmax(0,1fr)] items-center gap-2">
      <span className="text-[12.5px] font-semibold text-text-secondary">{day}</span>
      <i
        className={cx(
          "rounded-[9px] px-2.5 py-[7px] text-[13px] font-semibold not-italic [&_small]:block [&_small]:text-[11.5px] [&_small]:font-medium [&_small]:text-text-muted",
          kind === "job" && "bg-surface ring-1 ring-inset ring-border-subtle",
          kind === "ours" && "bg-interactive-subtle ring-1 ring-inset ring-interactive",
          kind === "free" && "border border-dashed border-border-default font-medium text-text-muted",
        )}
      >
        {children}
      </i>
    </div>
  );
}

/** What each role sees in Kordis (f-role-scr): the planner's Startpunt, an agenda, a request, the shifts. */
export function RoleScreen({ role }: { role: Role }) {
  const text = useText();
  if (role === "planner") {
    return (
      <Win title={`${r.org} · ${text("site.example.nav.start")}`}>
        <div className="flex items-center justify-between gap-2.5">
          <b className="text-[15px] font-semibold">{text("site.home.roles.screen.waiting")}</b>
          <span className="rounded-full bg-interactive-subtle px-2 py-0.5 text-[12px] font-semibold text-interactive">{r.waiting.length}</span>
        </div>
        {r.waiting.map((item) =>
          item.kind === "expires" ? (
            <Row key={item.kind} name={item.name!} title={text("site.home.hold.ping", { name: item.name! })} meta={item.meta!}>
              <em className={send}>{text("site.home.roles.screen.decide")}</em>
            </Row>
          ) : item.kind === "open" ? (
            <Row key={item.kind} name="?" tone="grey" title={text("site.home.roles.screen.open", { day: item.day! })} meta={item.meta!}>
              <em className={send}>{text("site.example.tab.ask")}</em>
            </Row>
          ) : (
            <Row key={item.kind} name={item.name!} tone="grey" title={text("site.home.roles.screen.noAnswer", { name: item.name! })} meta={`${r.project} · ${text("site.home.roles.screen.askedFor", { days: item.days! })}`}>
              <em className={sendGrey}>{text("site.home.roles.screen.remind")}</em>
            </Row>
          ),
        )}
      </Win>
    );
  }
  if (role === "worker") {
    return (
      <Phone name={r.agenda.name} label={text("site.example.nav.agenda")}>
        <small className="text-[12px] text-text-muted">{r.agenda.month}</small>
        {r.agenda.days.map((day) =>
          day.job ? (
            <Day key={day.day} day={day.day} kind={day.ours ? "ours" : "job"}>
              {day.job}
              <small>{day.by}</small>
            </Day>
          ) : (
            <Day key={day.day} day={day.day} kind="free">
              {text("site.home.roles.screen.free")}
            </Day>
          ),
        )}
      </Phone>
    );
  }
  if (role === "crew") {
    return (
      <Win title={`${r.crew.name} · ${text("site.home.roles.screen.requests")}`}>
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <b className="text-[15px] font-semibold">
            {r.project} · {r.crew.days}
          </b>
          <span className="rounded-full bg-interactive-subtle px-2 py-0.5 text-[12px] font-semibold text-interactive">{text("site.home.roles.screen.places", { count: r.crew.places })}</span>
        </div>
        <p className="m-0 text-[12.5px] text-text-muted">{text("site.home.roles.screen.forwarded")}</p>
        {r.crew.people.map((person) => (
          <Row
            key={person.name}
            name={person.name}
            tone={person.no ? "grey" : "blue"}
            dim={person.no}
            title={person.name}
            meta={person.no ? text("site.example.ask.no") : text("site.example.yesOn", { days: person.yesOn! })}
          >
            {person.send && <em className={send}>{text("site.home.roles.screen.send")}</em>}
          </Row>
        ))}
      </Win>
    );
  }
  return (
    <Phone name={r.staff.name} label={text("site.home.roles.screen.shifts")}>
      {r.staff.shifts.map((shift) => (
        <Day key={shift.day} day={shift.day} kind="ours">
          {shift.job}
          <small>{shift.when}</small>
        </Day>
      ))}
      <small className="mt-1.5 text-[12px] text-text-muted">{text("site.home.roles.screen.passport")}</small>
      <div className="flex flex-wrap gap-1.5">
        {r.staff.passport.map((item) => (
          <span key={item} className="rounded-[9px] bg-surface px-2.5 py-1.5 text-[12.5px] font-semibold ring-1 ring-inset ring-border-subtle">
            {item}
          </span>
        ))}
      </div>
    </Phone>
  );
}
