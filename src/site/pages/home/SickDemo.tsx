import { useEffect, useRef, useState } from "react";
import { useText } from "~/core/i18n/useText";
import { Button, cx } from "~/core/ui";
import { Section } from "~/site/blocks/Section";
import { MiniSlot } from "~/site/examples/MiniSlot";
import { useReducedMotion } from "~/site/motion";
import { Avatar } from "./Avatar";
import { sickDemo as demo } from "./fixtures";

type View = { name: "start" } | { name: "leave" } | { name: "ask"; shown: number } | { name: "done"; who: string };

const stepOf = { start: 0, leave: 1, ask: 1, done: 2 } as const;

/**
 * Iemand ziek? (#ziek, f-try): a working example that sends nothing. Sven reports sick, his place opens,
 * and you take the stand-in he puts forward or ask the place to your network and pick from the answers.
 */
export function SickDemo() {
  const text = useText();
  const reduced = useReducedMotion();
  const [view, setView] = useState<View>({ name: "start" });
  const [flash, setFlash] = useState(0);
  const body = useRef<HTMLDivElement>(null);
  const focusNext = useRef(false);

  // The answers to the open place come in one by one.
  useEffect(() => {
    if (view.name !== "ask" || view.shown >= demo.answers.length) return;
    const timer = setTimeout(() => setView({ name: "ask", shown: view.shown + 1 }), reduced ? 0 : view.shown === 0 ? 700 : 900);
    return () => clearTimeout(timer);
  }, [view, reduced]);

  // After a click the first button of the new view gets the focus, so the keyboard stays in the example.
  useEffect(() => {
    if (!focusNext.current) return;
    const button = body.current?.querySelector("button");
    if (button) {
      button.focus({ preventScroll: true });
      focusNext.current = false;
    }
  }, [view]);

  const go = (next: View) => {
    focusNext.current = true;
    if (next.name !== "ask") setFlash((n) => n + 1);
    setView(next);
  };

  const open = view.name === "leave" || view.name === "ask";
  const filled = open ? demo.team.length : demo.team.length + 1;
  const total = demo.team.length + 1;
  const step = stepOf[view.name];
  const who = view.name === "done" ? view.who : demo.sick;

  return (
    <Section
      layout="two"
      id="ziek"
      line
      title={text("site.home.demo.title")}
      lead={
        <>
          <p className="m-0">{text("site.home.demo.body")}</p>
          <p className="m-0 mt-4 max-w-[48ch] text-[15px] text-text-muted">{text("site.home.demo.try")}</p>
        </>
      }
      caption={text("site.home.demo.caption")}
      media={
        <div data-demo="" className="overflow-hidden rounded-[14px_14px_10px_10px] bg-surface text-[13.5px] leading-[1.4] shadow-window">
          <div className="flex items-center gap-1.5 border-b border-border-faint bg-surface-sunken px-3.5 py-2.5" aria-hidden="true">
            <i className="size-[9px] rounded-full bg-border-default" />
            <i className="size-[9px] rounded-full bg-border-default" />
            <i className="size-[9px] rounded-full bg-border-default" />
            <span className="ml-2.5 min-w-0 truncate text-[12.5px] text-text-muted">
              {demo.project} · {text("site.example.tab.team")}
            </span>
            <small className="ml-auto pl-3 text-[12px] whitespace-nowrap text-text-muted">{text("site.example.caption")}</small>
          </div>
          <div className="p-3.5 sm:px-[22px] sm:pt-[18px] sm:pb-[22px]">
            <ol aria-label={text("site.home.demo.steps")} className="m-0 mb-4 grid list-none grid-cols-3 gap-1.5 p-0 text-[12.5px] font-semibold">
              {(["1", "2", "3"] as const).map((n, index) => (
                <li
                  key={n}
                  data-d-step={index}
                  aria-current={index === step ? "step" : undefined}
                  className={cx(
                    "border-t-[3px] pt-2 transition-colors duration-300",
                    index === step ? "border-interactive text-text-primary" : index < step ? "border-interactive/45 text-text-secondary" : "border-border-subtle text-text-muted",
                  )}
                >
                  {text(`site.home.demo.step.${n}`)}
                </li>
              ))}
            </ol>
            <div className="mb-3 flex items-start justify-between gap-3">
              <div>
                <b className="block text-[15px] font-semibold">{demo.day}</b>
                <small className="text-[13px] text-text-muted">{demo.shift}</small>
              </div>
              <em data-d-count="" className="text-[13px] font-semibold whitespace-nowrap text-text-secondary not-italic">
                {text("site.example.filled", { filled, total })}
              </em>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <span key={flash} data-flash={flash ? "" : undefined} data-d-slot="" className="grid">
                <MiniSlot slot={open ? { state: "open" } : { name: who, state: "fixed" }} note={open ? text("site.home.demo.left", { name: demo.sickShort }) : undefined} />
              </span>
              {demo.team.map((name) => (
                <MiniSlot key={name} slot={{ name, state: "fixed" }} />
              ))}
            </div>
            <div ref={body} data-d-body="" aria-live="polite" className="mt-4 border-t border-border-faint pt-4 sm:min-h-[178px]">
              {view.name === "start" && (
                <div className="flex flex-col items-start gap-2.5">
                  <p className="m-0 text-[15px]">
                    <b className="font-semibold">{text("site.home.demo.start.done")}</b> {text("site.home.demo.start.rest")}
                  </p>
                  <p className="m-0 text-[14px] text-text-secondary">{text("site.home.demo.start.question")}</p>
                  <Button variant="primary" size="md" onClick={() => go({ name: "leave" })}>
                    {text("site.home.demo.leave", { name: demo.sickShort })}
                  </Button>
                </div>
              )}
              {view.name === "leave" && (
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center gap-2.5">
                    <Avatar name={demo.sick} />
                    <div>
                      <b className="block text-[13.5px] font-semibold">{text("site.home.demo.left", { name: demo.sick })}</b>
                      <small className="text-[12px] text-text-muted">{demo.at}</small>
                    </div>
                  </div>
                  <p className="m-0 rounded-[10px] bg-surface-sunken px-3 py-2 text-[14px]">{demo.quote}</p>
                  <div className="flex flex-wrap gap-2">
                    <Button variant="primary" size="md" onClick={() => go({ name: "done", who: demo.forward })}>
                      {text("site.home.demo.take", { name: demo.forward })}
                    </Button>
                    <Button size="md" variant="secondary" onClick={() => go({ name: "ask", shown: 0 })}>
                      {text("site.home.demo.ask")}
                    </Button>
                  </div>
                </div>
              )}
              {view.name === "ask" && (
                <div>
                  <p className="m-0 mb-2 text-[13px] text-text-muted">{text("site.home.demo.asked", { shift: demo.askShift })}</p>
                  <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
                    {demo.answers.slice(0, view.shown).map((answer) => (
                      <li key={answer.name} className="flex items-center justify-between gap-2.5 rounded-[10px] bg-surface-sunken px-2.5 py-2 motion-safe:animate-[example-in_.4s_ease_both]">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <Avatar name={answer.name} tone={answer.yes ? "brand" : "grey"} />
                          <div className="min-w-0">
                            <b className="block text-[13.5px] font-semibold">{answer.name}</b>
                            <small className="text-[12px] text-text-muted">{answer.note}</small>
                          </div>
                        </div>
                        {answer.yes ? (
                          <Button variant="primary" size="sm" onClick={() => go({ name: "done", who: answer.name })}>
                            {text("site.home.demo.pick")}
                          </Button>
                        ) : (
                          <span className="text-[13px] text-text-muted">{text("site.home.demo.cant")}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {view.name === "done" && (
                <div className="flex flex-col items-start gap-3 text-[15px]">
                  <span>
                    <b className="font-semibold">{text("site.home.demo.done", { filled, total })}</b>{" "}
                    {text("site.home.demo.doneRest", { name: view.who, was: demo.sickShort })}
                  </span>
                  <Button size="md" variant="secondary" onClick={() => go({ name: "start" })}>
                    {text("site.home.demo.again")}
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      }
    />
  );
}
