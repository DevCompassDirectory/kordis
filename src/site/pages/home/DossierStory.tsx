import { type ReactNode, useRef } from "react";
import { useText } from "~/core/i18n/useText";
import { cx } from "~/core/ui";
import { eH2, eText } from "~/site/blocks/heading";
import { clamp } from "./motion";
import { dossier as d } from "./fixtures";
import { useSeq } from "./play";
import { ScrollStory } from "./ScrollStory";

/** A part of the card that appears at a share of the story, or stands there when the story stands still. */
function At({ on, live, className, children, outcome }: { on: boolean; live: boolean; className?: string; children: ReactNode; outcome?: string }) {
  return (
    <div data-on={on ? "" : undefined} data-outcome={outcome} className={cx(className, live && "transition-[opacity,translate] duration-500 ease-[cubic-bezier(.2,.8,.2,1)]", !on && "translate-y-2.5 opacity-0")}>
      {children}
    </div>
  );
}

function Ticks({ count, filled, live }: { count: number; filled: number; live: boolean }) {
  return (
    <span className="flex gap-1">
      {Array.from({ length: count }, (_, index) => (
        <i key={index} className={cx("h-2 max-w-[22px] flex-1 rounded", live && "transition-colors duration-250", index < filled ? "bg-interactive" : "bg-interactive-subtle")} />
      ))}
    </span>
  );
}

/**
 * Per klus vastgelegd hoe jullie werken (#dossier, f-dos): while you scroll the eleven role questions and the
 * two about the person fill up, three answers appear, then the outcome Zelfstandig and the signature.
 */
export function DossierStory() {
  const text = useText();
  return (
    <ScrollStory id="dossier" labelledBy="dossier-title" run="300vh">
      {({ live, p }) => <DossierBody live={live} p={p} text={text} />}
    </ScrollStory>
  );
}

function DossierBody({ live, p, text }: { live: boolean; p: number; text: ReturnType<typeof useText> }) {
  const card = useRef<HTMLDivElement>(null);
  const seq = useSeq(card);
  // Standing still the card builds up once when it comes into view: everything at once, after a moment.
  const share = live ? p : seq === "shown" ? 1 : 0;
  const role = share < 0.04 ? 0 : Math.min(d.roleQuestions, Math.round(clamp((share - 0.04) / 0.26) * d.roleQuestions));
  const person = share < 0.36 ? 0 : Math.min(d.personQuestions, Math.round(clamp((share - 0.36) / 0.12) * d.personQuestions));
  const total = d.roleQuestions + d.personQuestions;
  return (
    <div className="grid items-center gap-[clamp(2rem,6vw,6rem)] min-[861px]:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <div className="min-w-0">
        <h2 id="dossier-title" className={cx(eH2, "max-w-[16ch]")}>
          {text("site.home.dossier.title")}
        </h2>
        <div className={cx(eText, "max-w-[52ch]")}>{text("site.home.dossier.body")}</div>
        <ol className="m-0 mt-[22px] mb-[26px] flex list-none flex-col gap-2.5 p-0 [@media(max-height:880px)]:my-4 [@media(max-height:880px)]:gap-1.5">
          {d.beats.map((at, index) => {
            const on = !live || p >= at;
            return (
              <li
                key={at}
                data-on={on ? "" : undefined}
                className={cx(
                  "flex items-baseline gap-3 text-[15.5px] transition-colors duration-300 before:size-2.5 before:flex-none before:rounded-full before:transition-[background-color,box-shadow] before:duration-300",
                  on ? "text-text-primary before:bg-interactive" : "text-text-muted before:shadow-[inset_0_0_0_1.5px_var(--color-text-muted)]",
                )}
              >
                {text(`site.home.dossier.beat.${index + 1}` as "site.home.dossier.beat.1")}
              </li>
            );
          })}
        </ol>
        <div data-vow="" className="max-w-[52ch] border-l-2 border-interactive pl-4">
          <b className="block text-[16px] font-semibold">{text("site.home.vow.title")}</b>
          <p className="m-0 mt-1 text-[15px] leading-[1.55] text-text-secondary">{text("site.home.vow.body")}</p>
        </div>
      </div>
      <figure className="m-0 min-w-0">
        <div aria-hidden="true" className="rounded-[22px] bg-surface-tint p-[clamp(14px,3vw,36px)] ring-1 ring-inset ring-border-tint">
          <div ref={card} data-example="dossier" className="flex flex-col gap-2.5 rounded-[14px] bg-surface p-5 shadow-window [@media(max-height:880px)]:gap-[7px]">
            <div className="mb-1">
              <b className="block text-[15px] font-semibold">{text("site.home.dossier.card", { name: d.name })}</b>
              <small className="text-[12.5px] text-text-muted">{d.project}</small>
            </div>
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1.5">
              <span className="grid grid-cols-[152px_minmax(0,1fr)] items-center gap-2.5 text-[12.5px] whitespace-nowrap text-text-muted max-[560px]:grid-cols-[132px_minmax(0,1fr)]">
                {text("site.example.dossier.role")}
                <Ticks count={d.roleQuestions} filled={role} live={live} />
              </span>
              <em data-dos-count="" className="row-span-2 text-[13px] font-semibold whitespace-nowrap text-text-secondary not-italic">
                {text("site.home.dossier.count", { count: role + person, total })}
              </em>
              <span className="grid grid-cols-[152px_minmax(0,1fr)] items-center gap-2.5 text-[12.5px] whitespace-nowrap text-text-muted max-[560px]:grid-cols-[132px_minmax(0,1fr)]">
                {text("site.example.dossier.person")}
                <Ticks count={d.personQuestions} filled={person} live={live} />
              </span>
            </div>
            {d.answers.map((answer) => (
              <At key={answer.q} on={share >= answer.at} live={live || seq === "shown"} className="rounded-[10px] bg-surface-sunken px-3 py-[9px]">
                <small className="block text-[12px] text-text-muted">{text(`site.example.dossier.${answer.q}`)}</small>
                <b className="text-[13px] font-[560]">{answer.a}</b>
              </At>
            ))}
            {/* An outcome of a dossier: one of the places where green belongs. */}
            <At outcome="independent" on={share >= d.outcomeAt} live={live || seq === "shown"} className="grid gap-0.5 rounded-[10px] bg-outcome-independent-bg px-3 py-2.5 ring-1 ring-inset ring-outcome-independent-br">
              <b className="font-[680] text-outcome-independent-fg">{text("site.home.dossier.outcome.independent")}</b>
              <span className="text-[12.5px] text-text-secondary">{text("site.home.dossier.independent")}</span>
            </At>
            <At on={share >= d.signedAt} live={live || seq === "shown"} className="grid grid-cols-[96px_minmax(0,1fr)_auto] items-center gap-3 rounded-[10px] px-3 py-2 ring-1 ring-inset ring-border-subtle max-[560px]:grid-cols-[80px_minmax(0,1fr)] max-[560px]:[&>span]:col-span-2 max-[560px]:[&>span]:justify-self-start">
              <svg viewBox="0 0 160 40" className="h-7 w-24 fill-none stroke-text-primary stroke-2 [stroke-linecap:round] [stroke-linejoin:round] max-[560px]:w-20">
                <path
                  pathLength={1}
                  d="M6 30c10-16 18-24 22-20s-8 22-2 20 12-18 18-16-4 14 2 13 10-12 16-11 2 10 8 9 16-10 26-9 20 2 30 0"
                  className={cx("[stroke-dasharray:1]", (live || seq === "shown") && "transition-[stroke-dashoffset] delay-150 duration-[1400ms] ease-out", share >= d.signedAt ? "[stroke-dashoffset:0]" : "[stroke-dashoffset:1]")}
                />
              </svg>
              <div className="min-w-0">
                <b className="block text-[13px] font-[620]">{text("site.home.dossier.signed", { name: d.name })}</b>
                <small className="text-[12px] text-text-muted">{text("site.example.dossier.signedVia", { day: d.signedOn })}</small>
              </div>
              <span className="rounded-[7px] bg-interactive-subtle px-2.5 py-[5px] text-[12px] font-semibold whitespace-nowrap text-interactive">{text("site.home.dossier.proof")}</span>
            </At>
          </div>
          <At on={share >= d.othersAt} live={live || seq === "shown"} className="mt-3.5 flex flex-wrap items-center gap-2 text-[13px] text-text-secondary">
            {text("site.home.dossier.others")}
            <span data-outcome="attention" className="rounded-md bg-outcome-attention-bg px-2 py-0.5 font-semibold text-outcome-attention-fg ring-1 ring-inset ring-outcome-attention-br">{text("site.home.dossier.outcome.attention")}</span>
            <span data-outcome="doubt" className="rounded-md bg-outcome-doubt-bg px-2 py-0.5 font-semibold text-outcome-doubt-fg ring-1 ring-inset ring-outcome-doubt-br">{text("site.home.dossier.outcome.doubt")}</span>
          </At>
        </div>
        <figcaption className="mt-3 text-[13px] leading-5 text-text-muted">{text("site.example.caption")}</figcaption>
      </figure>
    </div>
  );
}
