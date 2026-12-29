import { useState } from "react";
import { useText } from "~/core/i18n/useText";
import { cx, focusRing } from "~/core/ui";
import { Section } from "~/site/blocks/Section";
import { useHydrated } from "~/site/useHydrated";
import { Avatar } from "./Avatar";
import { type Answer, answers, chat, memo, sheet } from "./fixtures";

type View = "now" | "kordis";

// Both sides stand in the same cell of the grid, so the card keeps its height and nothing moves when
// you switch. The side that is away is inert and hidden from a screen reader (B.9).
const away = "invisible opacity-0 motion-safe:translate-y-1.5 transition-[opacity,translate,visibility] duration-[160ms] motion-reduce:transition-none";
const shown = "visible opacity-100 translate-y-0 transition-[opacity,translate] delay-[160ms] duration-[280ms] motion-reduce:transition-none";

/**
 * Dezelfde antwoorden, maar op een plek (c-ba): the switch Zoals nu / Met Kordis. Built in advance it
 * shows Met Kordis, and the switch works once the page has hydrated, so nothing jumps after loading.
 */
export function BeforeAfter() {
  const text = useText();
  const hydrated = useHydrated();
  const [view, setView] = useState<View>("kordis");
  const button = (value: View, label: string) => (
    <button
      type="button"
      aria-pressed={view === value}
      disabled={!hydrated}
      onClick={() => setView(value)}
      className={cx(
        "min-h-[42px] cursor-pointer rounded-[9px] px-5 text-[15px] font-semibold whitespace-nowrap transition-colors disabled:cursor-default",
        focusRing,
        view === value ? "bg-surface text-text-primary shadow-[0_1px_3px_rgb(23_21_43/0.1)] ring-1 ring-border-subtle" : "text-text-secondary hover:text-text-primary",
        view === value && value === "kordis" && "text-interactive",
      )}
    >
      {label}
    </button>
  );
  return (
    <Section layout="head" title={text("site.home.compare.title")} lead={text("site.home.compare.lead")}>
      <div data-compare="" data-example="compare" className="rounded-[22px] bg-surface p-[clamp(14px,2vw,22px)] ring-1 ring-border-subtle">
        <div className="mb-[18px] flex flex-wrap items-center justify-between gap-3">
          <div role="group" aria-label={text("site.home.compare.switch")} className="inline-grid grid-cols-2 rounded-xl bg-surface-sunken p-1 ring-1 ring-inset ring-border-subtle">
            {button("now", text("site.home.compare.now"))}
            {button("kordis", text("site.home.compare.kordis"))}
          </div>
          <span className="text-[13.5px] whitespace-nowrap text-text-muted">{text("site.example.caption")}</span>
        </div>
        <div className="grid [&>*]:[grid-area:1/1]">
          <div data-panel="now" inert={view !== "now"} aria-hidden={view !== "now"} className={view === "now" ? shown : away}>
            <Mess />
          </div>
          <div data-panel="kordis" inert={view !== "kordis"} aria-hidden={view !== "kordis"} className={view === "kordis" ? shown : away}>
            <Tidy />
          </div>
        </div>
      </div>
    </Section>
  );
}

/** Zoals nu: a group chat, a sheet with a struck row and a note, a little askew. */
function Mess() {
  const text = useText();
  return (
    <div className="grid items-start gap-[18px] rounded-2xl bg-surface-sunken p-3.5 ring-1 ring-inset ring-border-faint min-[861px]:grid-cols-[1.2fr_1fr_.8fr]">
      <div aria-label={text("site.home.compare.chat")} role="group" className="flex -rotate-1 flex-col gap-1.5 rounded-[14px] bg-surface-tint-warm p-3 text-[14px] leading-[1.35] ring-1 ring-inset ring-border-subtle">
        <div className="px-0.5 pb-1 text-[13px] font-semibold text-text-secondary">{chat.title}</div>
        {chat.messages.map((message, index) => (
          <p
            key={index}
            className={cx(
              "m-0 max-w-[85%] px-2.5 py-[7px]",
              message.from ? "self-start rounded-[10px_10px_10px_3px] bg-surface" : "self-end rounded-[10px_10px_3px_10px] bg-surface-sunken",
            )}
          >
            {message.from && <b className="block text-[12px] font-semibold text-text-secondary">{message.from}</b>}
            {message.body}
          </p>
        ))}
      </div>
      <div aria-label={text("site.home.compare.sheet")} role="group" className="mt-3.5 rotate-[.8deg] overflow-hidden rounded-md border border-border-default bg-surface font-mono text-[13.5px]">
        {[{ cells: sheet.head, head: true, struck: false }, ...sheet.rows.map((row) => ({ ...row, head: false, struck: row.struck ?? false }))].map((row, index) => (
          <div key={index} className="grid grid-cols-[26px_1fr_1fr_.8fr]">
            {row.cells.map((cell, column) => (
              <span
                key={column}
                className={cx(
                  "min-h-[31px] truncate border-r border-b border-border-faint px-[7px] py-1.5",
                  (row.head || column === 0) && "bg-surface-sunken text-center text-[12px] text-text-muted",
                  row.struck && column > 0 && "text-text-muted line-through",
                )}
              >
                {cell}
              </span>
            ))}
          </div>
        ))}
      </div>
      <div aria-label={text("site.home.compare.memo")} role="group" className="mt-7 -rotate-[1.6deg] rounded-xl bg-surface-tint-warm px-4 py-3.5 text-[14.5px] leading-[1.5] text-text-secondary ring-1 ring-inset ring-border-subtle">
        <b className="mb-1 block text-text-primary">{memo.title}</b>
        {memo.lines.map((line) => (
          <p key={line} className="m-0">
            {line}
          </p>
        ))}
      </div>
    </div>
  );
}

function answerLine(text: ReturnType<typeof useText>, answer: Answer) {
  return [
    answer.via && text("site.example.via", { supplier: answer.via }),
    answer.yesOn && text("site.example.yesOn", { days: answer.yesOn }),
    answer.noOn && text("site.home.compare.no", { day: answer.noOn }),
  ]
    .filter(Boolean)
    .join(" · ");
}

/** Met Kordis: every answer on one place, how long each yes holds, and what that means for the shift. */
function Tidy() {
  const text = useText();
  return (
    <div className="grid items-start gap-4 text-[15px] min-[861px]:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <div className="rounded-2xl px-4 pt-3 pb-1 ring-1 ring-inset ring-border-subtle">
        <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-border-faint px-1 pt-0.5 pb-2.5">
          <b className="font-semibold">{text("site.home.compare.answers")}</b>
          <span className="text-[14px] text-text-muted">{answers.shift}</span>
        </div>
        <ul className="m-0 list-none p-0">
          {answers.rows.map((answer) => (
            <li
              key={answer.name}
              data-answer=""
              className={cx("flex flex-wrap items-center gap-x-3 gap-y-1.5 border-b border-border-faint px-1 py-[9px] last:border-b-0", answer.noOn && "opacity-60")}
            >
              <Avatar name={answer.name} tone={answer.tone} />
              <div className="flex min-w-0 flex-1 basis-[calc(100%-42px)] flex-col min-[561px]:basis-0">
                <b className="truncate font-semibold">{answer.name}</b>
                <small className="text-[13.5px] text-text-muted">{answerLine(text, answer)}</small>
              </div>
              <Hold answer={answer} />
            </li>
          ))}
        </ul>
      </div>
      <div className="flex flex-col gap-1.5 self-start rounded-2xl bg-surface-tint p-[18px] ring-1 ring-inset ring-border-tint">
        <p className="m-0 text-[16px] text-text-secondary">
          <b className="block text-[clamp(1.8rem,3vw,2.4rem)] leading-[1.1] font-semibold tracking-[-0.025em] text-text-primary">
            {text("site.home.compare.filled", { filled: answers.filled, total: answers.total })}
          </b>
          {text("site.home.compare.filledRest")}
        </p>
        <p className="m-0 text-[14.5px] text-text-secondary">{text("site.home.compare.sub")}</p>
        <p className="m-0 mt-2.5 flex items-start gap-[9px] border-t border-border-tint pt-3 text-[14.5px] text-text-secondary">
          <Bell />
          {text("site.home.compare.bell")}
        </p>
      </div>
    </div>
  );
}

/** How long a yes holds, or that someone is busy or said no. Bezet is dark grey with a line, never orange. */
function Hold({ answer }: { answer: Answer }) {
  const text = useText();
  const pill = "ml-[42px] flex-none rounded-lg px-2.5 py-[5px] text-[13.5px] font-semibold whitespace-nowrap min-[561px]:ml-0";
  if (answer.holdUntil) return <span className={cx(pill, "bg-interactive-subtle text-interactive")}>{text("site.example.holdUntil", { day: answer.holdUntil })}</span>;
  if (answer.busyFrom)
    return (
      <span data-busy="" className={cx(pill, "bg-surface text-text-primary ring-1 ring-inset ring-border-strong")}>
        {text("site.home.compare.busy", { time: answer.busyFrom })}
      </span>
    );
  return <span className={cx(pill, "bg-surface-sunken text-text-muted")}>{text("site.home.compare.noShort")}</span>;
}

export function Bell() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="mt-0.5 size-[18px] flex-none fill-none stroke-interactive stroke-[1.8] [stroke-linecap:round] [stroke-linejoin:round]">
      <path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z" />
      <path d="M10 20.5h4" />
    </svg>
  );
}
