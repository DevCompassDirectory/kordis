import { ArrowDown, CalendarCheck, CalendarClock, Star } from "lucide-react";
import { useText } from "~/core/i18n/useText";
import { cx } from "~/core/ui";
import { SiteWindow } from "~/site/examples/SiteWindow";
import { Avatar } from "~/site/pages/home/Avatar";
import { chain, crew, request, requestStory } from "./fixtures";

const W = "@min-[720px]:";
const fade = "transition-[opacity,translate] duration-400 motion-reduce:transition-none";

/**
 * The request of Dijkman in the app of Ilse (proef/alexandra/uitvraag.html). At p 0 nothing is sent; as p goes
 * to 1 she sends names per shift, Dijkman chooses, and a shift change comes in that she says yes to. Every part keeps
 * its place and only fades in or changes colour, so the window keeps its height. Wide, as in the opening, the
 * shifts stand on the right.
 */
export function RequestPane({ p }: { p: number }) {
  const text = useText();
  const { steps } = requestStory;
  const count = request.shifts.reduce((sum, shift) => sum + shift.places, 0);
  const chosen = p >= steps.chosen;
  return (
    <SiteWindow title={request.project} label={text("site.crew.pane.sr")}>
      <div
        data-request-pane={
          p >= steps.changeOk
            ? "done"
            : chosen
              ? "chosen"
              : p >= steps.send[0]!
                ? "sending"
                : p >= steps.answer[0]!
                  ? "answers"
                  : p >= steps.ask
                    ? "asked"
                    : p >= steps.pool
                      ? "pool"
                      : "open"
        }
        className={`grid gap-3 p-4 ${W}grid-cols-2 ${W}gap-x-6`}
      >
        <div className={`flex flex-col gap-3 ${W}col-start-1 ${W}row-start-1`}>
          <div className="flex items-center gap-2.5">
            <Avatar name={request.org} tone="blue" />
            <div className="min-w-0">
              <small className="block text-[12px] text-text-muted">{text("site.crew.pane.asks", { org: request.org, count })}</small>
              <b className="block text-[15px] leading-5 font-semibold">{request.project}</b>
              <small className="block text-[12px] text-text-muted">{request.place}</small>
            </div>
            <span
              className={cx(
                "ml-auto flex-none self-start rounded-[10px] px-3 py-1.5 text-[12.5px] font-semibold transition-colors duration-300",
                (p >= steps.pool && p < steps.ask) || (p >= steps.answer[0]! && !chosen)
                  ? "bg-interactive text-on-interactive"
                  : "bg-surface-sunken text-text-muted",
              )}
            >
              {text(p >= steps.answer[0]! ? "site.crew.pane.send" : "site.crew.pane.ask")}
            </span>
          </div>
          <p className="m-0 rounded-[12px] rounded-tl-[4px] bg-surface-sunken px-3 py-2 text-[13px] leading-[1.45]">{request.message}</p>
        </div>

        <div className={`flex flex-col gap-2.5 ${W}col-start-2 ${W}row-start-1`}>
          {request.shifts.map((shift, index) => {
            const pool = p >= steps.pool;
            const asked = p >= steps.ask;
            const answered = p >= steps.answer[index]!;
            const sent = p >= steps.send[index]!;
            const changed = shift.day === request.change.day;
            return (
              <div key={shift.day} data-shift={shift.day} className="rounded-[12px] px-3 py-2.5 ring-1 ring-border-subtle ring-inset">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <b className="text-[14px] font-semibold">
                    {shift.day} · {shift.what}
                  </b>
                  <span className="text-[13px] font-semibold">{changed && p >= steps.changeOk ? request.change.time : shift.time}</span>
                </div>
                <small className="block text-[12px] text-text-muted">
                  {shift.role} · {text("site.crew.pane.places", { count: shift.places })}
                </small>
                {shift.wish && (
                  <small className="mt-1 flex items-center gap-1.5 text-[12px] text-text-secondary">
                    <Star aria-hidden="true" size={12} className="flex-none text-interactive" />
                    {text("site.crew.pane.wish")}: {shift.wish}
                  </small>
                )}
                <div
                  className={cx(
                    "grid transition-[grid-template-rows] duration-400 motion-reduce:transition-none",
                    pool ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
                  )}
                >
                  <div className="overflow-hidden">
                    <div className={cx("flex flex-wrap gap-1.5 pt-2 transition-opacity duration-400", pool ? "opacity-100" : "opacity-0")}>
                      {shift.asked.map((name, at) => {
                        const no = answered && shift.no.includes(name);
                        const picked = chosen && shift.chosen.includes(name);
                        return (
                          <span
                            key={name}
                            data-name={name}
                            data-no={no ? "" : undefined}
                            data-chosen={picked ? "" : undefined}
                            style={{ transitionDelay: (answered && !sent) || (sent && !chosen) ? `${at * 60}ms` : undefined }}
                            className={cx(
                              "rounded-[9px] px-2 py-0.5 text-[12px] leading-5 font-semibold transition-colors duration-300",
                              no
                                ? "bg-surface-sunken text-text-muted line-through decoration-text-muted/60"
                                : picked
                                  ? "bg-interactive text-on-interactive"
                                  : chosen
                                    ? "bg-surface-sunken text-text-muted"
                                    : answered
                                      ? "bg-interactive-subtle text-interactive"
                                      : asked
                                        ? "bg-surface-sunken text-text-secondary"
                                        : "bg-surface text-text-primary ring-1 ring-border-subtle ring-inset",
                            )}
                          >
                            {name}
                          </span>
                        );
                      })}
                    </div>
                    <small className="mt-1 block text-[11.5px] text-text-muted">
                      {chosen
                        ? `${text("site.crew.pane.chosen")} · ${shift.chosen.length}/${shift.places}`
                        : sent
                          ? text("site.crew.pane.sent")
                          : answered
                            ? text("site.crew.pane.answers", { yes: shift.asked.length - shift.no.length, no: shift.no.length })
                            : asked
                              ? text("site.crew.pane.asked")
                              : text("site.crew.pane.free", { count: shift.asked.length })}
                      <span data-busy="">{` · ${text("site.crew.pane.busy", { names: shift.busy.join(", ") })}`}</span>
                    </small>
                  </div>
                </div>
                {changed && (
                  <div
                    className={cx(
                      "grid transition-[grid-template-rows] duration-400 motion-reduce:transition-none",
                      p >= steps.change ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
                    )}
                  >
                    <div className="overflow-hidden">
                      <div
                        className={cx(
                          fade,
                          "mt-2 flex items-center justify-between gap-2 rounded-[10px] bg-surface-sunken px-2.5 py-1.5",
                          p >= steps.change ? "opacity-100" : "opacity-0",
                        )}
                      >
                        <small className="flex min-w-0 items-center gap-1.5 text-[12px] leading-[1.35]">
                          <CalendarClock aria-hidden="true" size={13} className="flex-none text-interactive" />
                          {text("site.crew.pane.change", { org: request.short, day: request.change.day, time: request.change.time })}
                        </small>
                        <span
                          className={cx(
                            "flex-none rounded-[8px] px-2 py-0.5 text-[11.5px] font-semibold transition-colors duration-300",
                            p >= steps.changeOk ? "bg-interactive text-on-interactive" : "bg-surface text-text-secondary",
                          )}
                        >
                          {text("site.crew.pane.changeOk")}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </SiteWindow>
  );
}

/** The crew of Verhoef Crew (proef/alexandra/crew.html): zzp'ers and people on the payroll, without any wage. */
export function CrewWindow() {
  const text = useText();
  return (
    <SiteWindow title={text("site.crew.team.window")} label={text("site.crew.team.sr")}>
      <div className="p-4">
        <small className="mb-2 block text-[12.5px] text-text-muted">{text("site.crew.team.count", { count: crew.count, linked: crew.linked })}</small>
        <ul className="m-0 list-none p-0">
          {crew.people.map((person) => (
            <li key={person.name} className={cx("flex items-center gap-3 border-t border-border-faint py-2 first:border-t-0", person.invited && "opacity-60")}>
              <Avatar name={person.name} tone={person.kind === "zzp" ? "brand" : "grey"} />
              <div className="min-w-0 flex-1">
                <b className="block truncate text-[13.5px] font-semibold">{person.name}</b>
                <small className="block text-[12px] text-text-muted">
                  {text(person.kind === "zzp" ? "site.crew.team.zzp" : "site.crew.team.payroll")} · {person.roles}
                </small>
              </div>
              <span className="flex flex-none items-center gap-1 text-[11.5px] text-text-secondary">
                {person.invited ? (
                  text("site.crew.team.invited")
                ) : (
                  <>
                    <CalendarCheck aria-hidden="true" size={12} className="text-interactive" />
                    <span className="hidden @min-[420px]:inline">{text("site.crew.team.linked")}</span>
                  </>
                )}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </SiteWindow>
  );
}

/** A chain of three links: Dijkman hires Verhoef Crew, Verhoef Crew hires Tom. Each link has its own agreements and dossier. */
export function ChainWindow() {
  const text = useText();
  return (
    <SiteWindow title={text("site.crew.chain.window")} label={text("site.crew.chain.sr")}>
      <ol className="m-0 flex list-none flex-col items-stretch p-4">
        {chain.map((link, index) => (
          <li key={link.name} className="flex flex-col items-center">
            {index > 0 && (
              <small className="flex items-center gap-1 py-1.5 text-[11.5px] text-text-muted">
                <ArrowDown aria-hidden="true" size={12} />
                {text("site.crew.chain.hires")}
              </small>
            )}
            <div className="flex w-full items-center gap-3 rounded-[12px] px-3 py-2.5 ring-1 ring-border-subtle ring-inset">
              <Avatar name={link.name} tone={index === 0 ? "blue" : index === 1 ? "brand" : "grey"} />
              <div className="min-w-0 flex-1">
                <b className="block truncate text-[13.5px] font-semibold">{link.name}</b>
                <small className="block text-[12px] text-text-muted">{link.what}</small>
              </div>
              {index > 0 && <small className="hidden flex-none text-[11.5px] text-text-secondary @min-[440px]:block">{text("site.crew.chain.own")}</small>}
            </div>
          </li>
        ))}
      </ol>
    </SiteWindow>
  );
}
