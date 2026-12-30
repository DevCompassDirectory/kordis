import { CalendarCheck, CircleAlert, Clock } from "lucide-react";
import { useText } from "~/core/i18n/useText";
import { cx } from "~/core/ui";
import { SiteWindow } from "~/site/examples/SiteWindow";
import { Avatar } from "~/site/pages/home/Avatar";
import { agreement, answerStory, ask, leave, sven } from "./fixtures";

const choices = ["yes", "no", "times"] as const;
const fade = "transition-[opacity,translate] duration-400 motion-reduce:transition-none";

/**
 * The question of Podium Oost in the app of Sven (proef/sven/uitvraag.html). At p 0 nothing is answered yet;
 * as p goes to 1 he says ja on Thursday, puts other times forward on Friday, picks his terms, and sends it.
 * Ja, Nee and Andere tijden are the same size (A12, B.21). Everything stays in its place: parts only change
 * their colour or fade in, so the window keeps its height.
 */
export function AnswerPane({ p }: { p: number }) {
  const text = useText();
  const { steps } = answerStory;
  const picked = (index: number) => {
    const shift = ask.shifts[index]!;
    if (shift.answer === "yes") return p >= steps.yes ? "yes" : null;
    return p >= steps.times ? "times" : null;
  };
  const done = ask.shifts.filter((_, index) => picked(index)).length;
  const sent = p >= steps.sent;
  return (
    <SiteWindow title={ask.project} label={text("site.workers.pane.sr")}>
      <div data-answer-pane={sent ? "sent" : done ? "answering" : "open"} className="grid gap-3 p-4 @min-[720px]:grid-cols-2 @min-[720px]:gap-x-6">
        <div className="flex flex-col gap-3 @min-[720px]:col-start-1 @min-[720px]:row-start-1">
          <div className="flex items-center gap-2.5">
            <Avatar name={ask.org} tone="blue" />
            <div className="min-w-0">
              <small className="block text-[12px] text-text-muted">{text("site.workers.pane.asks", { org: ask.org })}</small>
              <b className="block text-[15px] leading-5 font-semibold">{ask.project}</b>
            </div>
          </div>
          <p className="m-0 text-[12.5px] text-text-muted">
            {ask.place} · {ask.role}
          </p>
          <p className="m-0 rounded-[12px] rounded-tl-[4px] bg-surface-sunken px-3 py-2 text-[13px] leading-[1.45]">{ask.message}</p>
        </div>

        <div className="flex flex-col gap-3 @min-[720px]:col-start-2 @min-[720px]:row-span-3 @min-[720px]:row-start-1">
          {ask.shifts.map((shift, index) => {
            const answer = picked(index);
            return (
              <div key={shift.day} data-shift={shift.day} className="rounded-[12px] p-3 ring-1 ring-border-subtle ring-inset">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <b className="text-[14px] font-semibold">{shift.day}</b>
                  <span className="text-[13px] font-semibold">{shift.time}</span>
                </div>
                <small className="block text-[12px] text-text-muted">{shift.what}</small>
                <small className="mt-1 flex items-center gap-1.5 text-[12px] text-text-secondary">
                  {shift.clash ? (
                    <>
                      <CircleAlert aria-hidden="true" size={13} className="flex-none" />
                      {text("site.workers.pane.clash", { project: shift.clash, until: shift.clashUntil ?? "" })}
                    </>
                  ) : (
                    <>
                      <CalendarCheck aria-hidden="true" size={13} className="flex-none text-interactive" />
                      {text("site.workers.pane.free")}
                    </>
                  )}
                </small>
                <div className="mt-2 grid grid-cols-3 gap-1.5">
                  {choices.map((choice) => (
                    <span
                      key={choice}
                      data-choice={choice}
                      data-picked={answer === choice ? "" : undefined}
                      className={cx(
                        "grid place-items-center rounded-[9px] px-1 py-1.5 text-center text-[12.5px] leading-[1.2] font-semibold transition-colors duration-300",
                        answer === choice ? "bg-interactive text-on-interactive" : "bg-surface-sunken text-text-secondary",
                      )}
                    >
                      {text(`site.workers.pane.${choice}`)}
                    </span>
                  ))}
                </div>
                {shift.other && (
                  <small
                    className={cx(
                      fade,
                      "mt-2 flex items-center gap-1.5 text-[12.5px] font-semibold text-interactive",
                      p >= steps.other ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0",
                    )}
                  >
                    <Clock aria-hidden="true" size={13} />
                    {shift.other}
                  </small>
                )}
              </div>
            );
          })}
        </div>

        <div className="@min-[720px]:col-start-1 @min-[720px]:row-start-2">
          <b className="mb-1.5 block text-[13px] font-semibold">{text("site.workers.pane.terms")}</b>
          <div className="flex flex-wrap gap-1.5">
            {ask.sets.map((set) => {
              const on = Boolean(set.picked) && p >= steps.set;
              return (
                <span
                  key={set.name}
                  data-set={set.name}
                  data-picked={on ? "" : undefined}
                  className={cx(
                    "rounded-[10px] px-2.5 py-1.5 text-[12.5px] transition-colors duration-300",
                    on ? "bg-interactive-subtle font-semibold text-interactive ring-1 ring-interactive ring-inset" : "bg-surface-sunken text-text-secondary",
                  )}
                >
                  {set.name}
                </span>
              );
            })}
          </div>
          <small className={cx("mt-1.5 block text-[11.5px] text-text-muted transition-opacity duration-300", p >= steps.set ? "opacity-100" : "opacity-0")}>
            {text("site.workers.pane.setShown", { org: ask.org })}
          </small>
        </div>

        <div className="self-end border-t border-border-faint pt-3 @min-[720px]:col-start-1 @min-[720px]:row-start-3">
          <p className={cx(fade, "m-0 mb-2 text-[12.5px] text-text-secondary", p >= steps.hold ? "opacity-100" : "opacity-0")}>
            {text("site.workers.pane.hold", { days: ask.holdDays })}
          </p>
          <div className="grid">
            <div
              className={cx(
                "col-start-1 row-start-1 flex items-center justify-between gap-3 transition-opacity duration-300",
                sent ? "invisible opacity-0" : "opacity-100",
              )}
            >
              <small className="text-[12px] text-text-muted">{text("site.workers.pane.count", { done, all: ask.shifts.length })}</small>
              <span
                className={cx(
                  "rounded-[10px] px-3 py-1.5 text-[12.5px] font-semibold transition-colors duration-300",
                  done === ask.shifts.length && p >= steps.hold ? "bg-interactive text-on-interactive" : "bg-surface-sunken text-text-muted",
                )}
              >
                {text("site.workers.pane.send")}
              </span>
            </div>
            <p
              data-sent={sent ? "" : undefined}
              className={cx(
                "col-start-1 row-start-1 m-0 self-center text-[12.5px] font-semibold text-interactive transition-opacity duration-300",
                sent ? "opacity-100" : "invisible opacity-0",
              )}
            >
              {text("site.workers.pane.sent", { org: ask.org })}
            </p>
          </div>
        </div>
      </div>
    </SiteWindow>
  );
}

/** A vaste afspraak, drawn after the job page of Sven (proef/sven/klus.html, De afspraken). No price on the site. */
export function AgreementWindow() {
  const text = useText();
  const rows = [
    ["with", agreement.with],
    ["roles", agreement.roles],
    ["pay", agreement.pay],
    ["signed", agreement.signed],
  ] as const;
  return (
    <SiteWindow title={agreement.name} label={text("site.workers.once.sr")}>
      <div className="p-4">
        <small className="block text-[12px] font-semibold text-interactive">{text("site.workers.once.window")}</small>
        <b className="mb-3 block text-[15px] font-semibold">{agreement.name}</b>
        <dl className="m-0">
          {rows.map(([key, value]) => (
            <div key={key} className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-3 border-t border-border-faint py-2">
              <dt className="text-[12.5px] text-text-muted">{text(`site.workers.once.${key}`)}</dt>
              <dd className="m-0 text-[13px] font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-2 flex items-center gap-2 border-t border-border-faint pt-3">
          <Avatar name={sven.name} />
          <Avatar name={agreement.with} tone="blue" />
        </div>
      </div>
    </SiteWindow>
  );
}

/** Afmelden with someone put forward (a-leave in home E, from the side of the zzp'er). */
export function LeaveWindow() {
  const text = useText();
  return (
    <SiteWindow title={leave.project} label={text("site.workers.leave.sr")}>
      <div className="flex flex-col gap-3 p-4">
        <div>
          <b className="block text-[15px] font-semibold">{text("site.workers.leave.window", { day: leave.day })}</b>
          <small className="block text-[12.5px] text-text-muted">
            {leave.org} · {leave.time}
          </small>
        </div>
        <p className="m-0 text-[13px] leading-[1.5] text-text-secondary">{text("site.workers.leave.reason")}</p>
        <div>
          <b className="mb-1.5 block text-[13px] font-semibold">{text("site.workers.leave.propose")}</b>
          <div className="grid grid-cols-2 gap-1.5">
            <span className="grid place-items-center rounded-[9px] bg-surface-sunken px-2 py-1.5 text-[12.5px] font-semibold text-text-secondary">
              {text("site.workers.leave.none")}
            </span>
            <span className="grid place-items-center rounded-[9px] bg-interactive px-2 py-1.5 text-[12.5px] font-semibold text-on-interactive">
              {text("site.workers.leave.can")}
            </span>
          </div>
        </div>
        <div className="grid gap-2">
          {(
            [
              ["name", leave.propose],
              ["email", leave.email],
            ] as const
          ).map(([key, value]) => (
            <div key={key}>
              <small className="mb-1 block text-[12px] font-semibold text-text-secondary">{text(`site.workers.leave.${key}`)}</small>
              <span className="block rounded-[9px] px-3 py-2 text-[13px] ring-1 ring-border-default ring-inset">{value}</span>
            </div>
          ))}
        </div>
        <span className="self-end rounded-[10px] bg-interactive px-3 py-1.5 text-[12.5px] font-semibold text-on-interactive">
          {text("site.workers.leave.send")}
        </span>
      </div>
    </SiteWindow>
  );
}
