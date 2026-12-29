import type { ReactNode } from "react";
import { useText } from "~/core/i18n/useText";
import { cx } from "~/core/ui";
import { openStripes } from "~/site/examples/MiniSlot";
import { Avatar } from "./Avatar";
import { tour } from "./fixtures";

/** How far a step is, from 0 to 1, and whether it moves. Standing still every part is in its end state. */
export interface PaneProps {
  p: number;
  live: boolean;
}

/** A part that appears at a share of the step: faded in and up when it moves, simply there when it stands still. */
function At({ p, live, at, className, children }: PaneProps & { at: number; className?: string; children: ReactNode }) {
  const on = p >= at;
  return (
    <div
      data-at={at}
      data-on={on ? "" : undefined}
      className={cx(className, live && "transition-[opacity,translate] duration-500 ease-[cubic-bezier(.2,.8,.2,1)]", !on && "translate-y-2 opacity-0")}
    >
      {children}
    </div>
  );
}

const label = "mt-1 mb-2 text-[12px] font-semibold text-text-muted";

/** Opzet: two roles, three days with their shift and what is needed, and the total. */
export function SetupPane({ p, live }: PaneProps) {
  const text = useText();
  const places = tour.days.reduce((sum, day) => sum + day.count, 0);
  return (
    <div data-pane="setup">
      <div className={label}>{text("site.example.setup.roles")}</div>
      <div className="mb-3.5 flex flex-wrap gap-2">
        {tour.roles.map((role) => (
          <At key={role.name} p={p} live={live} at={role.at} className="inline-flex flex-col rounded-[10px] bg-surface px-3 py-2 ring-1 ring-inset ring-border-subtle">
            <b className="font-[620]">{role.name}</b>
            <small className="text-[12px] text-text-muted">{role.cert}</small>
          </At>
        ))}
      </div>
      <div className={label}>{text("site.example.setup.days")}</div>
      {tour.days.map((day) => (
        <At key={day.day} p={p} live={live} at={day.at} className="mb-1.5 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2.5 gap-y-0.5 @min-[480px]:grid-cols-[82px_minmax(0,1fr)_auto] rounded-[10px] bg-surface-sunken px-3 py-2.5">
          <b className="font-[640]">{day.day}</b>
          <span className="col-span-2 row-start-2 truncate text-text-secondary @min-[480px]:col-span-1 @min-[480px]:row-start-auto">{day.shift}</span>
          <span className="text-[12.5px] font-semibold whitespace-nowrap text-interactive">{text("site.example.setup.need", { count: day.count, role: day.role })}</span>
        </At>
      ))}
      <At p={p} live={live} at={tour.totalAt} className="mt-3 flex items-center justify-between gap-2.5 border-t border-border-faint pt-3 font-semibold">
        <span>{text("site.example.setup.total", { shifts: tour.days.length, places })}</span>
        <span className="rounded-lg bg-interactive px-3 py-[7px] text-[12.5px] whitespace-nowrap text-on-interactive">{text("site.example.setup.ask")}</span>
      </At>
    </div>
  );
}

/** Uitvragen: the question to six people, the answers per day coming in, and the count. */
export function AskPane({ p, live }: PaneProps) {
  const text = useText();
  const answered = tour.answers.filter((answer) => answer.at !== undefined && p >= answer.at).length;
  const cols = "grid grid-cols-[30px_minmax(0,1fr)_repeat(3,32px)] items-center gap-1.5 @min-[480px]:grid-cols-[30px_minmax(0,1fr)_repeat(3,46px)] @min-[480px]:gap-2.5";
  return (
    <div data-pane="ask">
      <At p={p} live={live} at={0.05} className="mb-2 flex flex-wrap justify-between gap-2.5 font-semibold">
        <span>{text("site.example.ask.sent", { count: tour.asked })}</span>
        <span data-count="" className="text-interactive">
          {text("site.example.ask.count", { count: answered, total: tour.asked })}
        </span>
      </At>
      <div className={cx(cols, "py-1 text-[11.5px] font-semibold text-text-muted")}>
        <span className="col-span-2" />
        {tour.askDays.map((day) => (
          <span key={day} className="text-center">
            {day}
          </span>
        ))}
      </div>
      {tour.answers.map((answer) => {
        const on = answer.at !== undefined && p >= answer.at;
        return (
          <div
            key={answer.name}
            data-answer=""
            data-on={on ? "" : undefined}
            className={cx(cols, "border-t border-border-faint py-[7px]", live && "transition-opacity duration-300", !on && "opacity-50")}
          >
            <Avatar name={answer.name} tone={answer.tone} />
            <div className="min-w-0 leading-[1.3]">
              <b className="block truncate font-[620]">{answer.name}</b>
              <small className="block truncate text-[12px] text-text-muted">
                {on && answer.said
                  ? answer.said
                  : answer.at === undefined
                    ? text("site.example.noAnswer")
                    : text(answer.crew ? "site.example.ask.askedCrew" : "site.example.ask.asked")}
              </small>
            </div>
            {answer.days.map((day, index) => (
              <i
                key={index}
                className={cx(
                  "grid h-6 place-items-center rounded-[7px] text-[12px] font-[640] not-italic",
                  live && "transition-[opacity,scale] duration-300",
                  !day && "ring-1 ring-inset ring-border-faint",
                  day === "yes" && "bg-interactive-subtle text-interactive",
                  day === "no" && "bg-surface-sunken text-text-muted",
                  day && !on && "scale-60 opacity-0",
                )}
              >
                {day && text(day === "yes" ? "site.example.ask.yes" : "site.example.ask.no")}
              </i>
            ))}
          </div>
        );
      })}
    </div>
  );
}

/** Inplannen: open places fill, first Voorlopig and then Vast, and the count of Vast, Voorlopig and Open. */
export function PlanPane({ p, live }: PaneProps) {
  const text = useText();
  const slots = tour.plan.flatMap((day) => day.slots);
  const placed = slots.filter((slot) => p >= slot.at);
  const fixed = placed.filter((slot) => slot.fixed !== undefined && p >= slot.fixed).length;
  const motion = live && "transition-[opacity,translate,background-color,box-shadow] duration-500 ease-[cubic-bezier(.2,.8,.2,1)]";
  return (
    <div data-pane="plan">
      {tour.plan.map((day) => (
        <div key={day.day} className="mb-2.5">
          <div className="mb-1.5 flex min-w-0 items-baseline gap-2.5">
            <b className="font-[640] whitespace-nowrap">{day.day}</b>
            <span className="truncate text-[12.5px] text-text-muted">{day.shift}</span>
          </div>
          <div className="grid grid-cols-2 gap-1.5 @min-[480px]:grid-cols-4">
            {day.slots.map((slot) => {
              const on = p >= slot.at;
              const isFixed = slot.fixed !== undefined && p >= slot.fixed;
              return (
                <span key={slot.name + day.day} data-slot={on ? (isFixed ? "fixed" : "provisional") : "open"} className="relative grid min-h-[50px] overflow-hidden rounded-[9px] [&>*]:[grid-area:1/1]">
                  <span className={cx("flex items-center rounded-[9px] px-2.5 text-[12.5px] text-text-muted ring-1 ring-inset ring-border-subtle", openStripes, live && "transition-opacity duration-300", on && "opacity-0")}>
                    {text("site.example.state.open")}
                  </span>
                  <span
                    className={cx(
                      "flex min-w-0 flex-col justify-center rounded-[9px] px-2.5 py-1.5",
                      motion,
                      isFixed ? "bg-interactive-subtle ring-1 ring-inset ring-interactive" : "bg-surface-tint ring-1 ring-inset ring-border-tint",
                      !on && "translate-x-9 opacity-0",
                    )}
                  >
                    <b className="truncate text-[12.5px] font-[620]">{slot.name}</b>
                    <span className="text-[11.5px] text-interactive">{text(isFixed ? "site.example.state.fixed" : "site.example.state.provisional")}</span>
                  </span>
                </span>
              );
            })}
          </div>
        </div>
      ))}
      <div data-count="" className="mt-3 flex flex-wrap gap-[18px] border-t border-border-faint pt-3 text-text-secondary">
        <span>
          {text("site.example.state.fixed")} <b className="ml-1 font-[680] text-text-primary tabular-nums">{fixed}</b>
        </span>
        <span>
          {text("site.example.state.provisional")} <b className="ml-1 font-[680] text-text-primary tabular-nums">{placed.length - fixed}</b>
        </span>
        <span>
          {text("site.example.plan.open")} <b className="ml-1 font-[680] text-text-primary tabular-nums">{slots.length - placed.length}</b>
        </span>
      </div>
    </div>
  );
}

/** Dossiers: the thirteen questions tick by, two answers, the outcome Zelfstandig and the signature that draws itself. */
export function DossierPane({ p, live }: PaneProps) {
  const text = useText();
  const d = tour.dossier;
  const ticks = (list: number[]) => (
    <span className="flex flex-wrap justify-end gap-1">
      {list.map((at) => (
        <i key={at} className={cx("size-3.5 rounded-[4px] ring-[1.5px] ring-inset ring-interactive", live && "transition-colors duration-250", p >= at ? "bg-interactive" : "bg-surface")} />
      ))}
    </span>
  );
  return (
    <div data-pane="dossier">
      <div className="mb-3 flex items-center gap-2.5">
        <Avatar name={d.name} />
        <div>
          <b className="block text-[15px] font-[640]">{d.name}</b>
          <small className="text-[12.5px] text-text-muted">{d.role}</small>
        </div>
      </div>
      <div className="mb-2.5 grid gap-1.5 text-[12.5px] text-text-secondary">
        <div className="flex items-center justify-between gap-2.5">
          <span>{text("site.example.dossier.role")}</span>
          {ticks(d.roleTicks)}
        </div>
        <div className="flex items-center justify-between gap-2.5">
          <span>{text("site.example.dossier.person")}</span>
          {ticks(d.personTicks)}
        </div>
      </div>
      {[
        { q: text("site.example.dossier.q1"), a: d.a1 },
        { q: text("site.example.dossier.q2"), a: d.a2 },
      ].map(({ q, a }) => (
        <At key={q} p={p} live={live} at={a.at} className="mb-1.5 rounded-[10px] bg-surface-sunken px-3 py-[9px]">
          <small className="block text-[12px] text-text-muted">{q}</small>
          <b className="text-[13px] font-[560]">{a.text}</b>
        </At>
      ))}
      {/* An outcome of a dossier: one of the places where green belongs. */}
      <At p={p} live={live} at={d.outcomeAt} className="my-2.5 grid gap-0.5 rounded-[10px] bg-outcome-independent-bg px-3 py-2.5 ring-1 ring-inset ring-outcome-independent-br">
        <b className="font-[680] text-outcome-independent-fg">{text("site.home.dossier.outcome.independent")}</b>
        <span className="text-[12.5px] text-text-secondary">{text("site.home.dossier.independent")}</span>
      </At>
      <At p={p} live={live} at={d.signedAt} className="grid grid-cols-[96px_minmax(0,1fr)_auto] items-center gap-3 rounded-[10px] px-3 py-2 ring-1 ring-inset ring-border-subtle">
        <svg viewBox="0 0 160 40" aria-hidden="true" className="h-7 w-24 fill-none stroke-text-primary stroke-2 [stroke-linecap:round] [stroke-linejoin:round]">
          <path
            pathLength={1}
            d="M6 30c10-16 18-24 22-20s-8 22-2 20 12-18 18-16-4 14 2 13 10-12 16-11 2 10 8 9 16-10 26-9 20 2 30 0"
            className={cx("[stroke-dasharray:1]", live && "transition-[stroke-dashoffset] delay-150 duration-[1400ms] ease-out", p >= d.signedAt ? "[stroke-dashoffset:0]" : "[stroke-dashoffset:1]")}
          />
        </svg>
        <div className="min-w-0">
          <b className="block text-[13px] font-[620]">{text("site.home.dossier.signed", { name: d.name })}</b>
          <small className="text-[12px] text-text-muted">{text("site.example.dossier.signedVia", { day: d.signedOn })}</small>
        </div>
        <span className="rounded-[7px] bg-interactive-subtle px-2.5 py-[5px] text-[12px] font-semibold whitespace-nowrap text-interactive">{text("site.home.dossier.proof")}</span>
      </At>
    </div>
  );
}

export const panes = [SetupPane, AskPane, PlanPane, DossierPane] as const;
export const paneTabs = ["setup", "ask", "team", "dossiers"] as const;
