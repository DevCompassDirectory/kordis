import { BellRing } from "lucide-react";
import { useText } from "~/core/i18n/useText";
import { cx } from "~/core/ui";
import { BeforeAfter } from "~/site/blocks/BeforeAfter";
import { Avatar } from "~/site/pages/home/Avatar";
import { answers, now } from "./fixtures";

const shape = "min-w-0 rounded-[16px] p-4 ring-1 ring-border-subtle ring-inset";
const card = `${shape} bg-surface`;

/** Zoals nu: the group chat, the list in a spreadsheet and the note on the phone. A picture: the text is in nowText. */
function Mess() {
  return (
    <div aria-hidden="true" className="grid items-start gap-3 min-[861px]:grid-cols-2 min-[1100px]:grid-cols-[1.15fr_1fr_0.8fr]">
      <div className={cx(card, "flex flex-col gap-2 min-[861px]:row-span-2 min-[1100px]:row-span-1")}>
        <b className="border-b border-border-default pb-2 text-[14px] font-semibold">{now.chat.title}</b>
        {now.chat.messages.map((message, index) => {
          const mine = message.from === "";
          return (
            <p
              key={index}
              className={cx(
                "m-0 max-w-[88%] rounded-[12px] px-3 py-1.5 text-[13.5px] leading-[1.4]",
                mine ? "self-end rounded-br-[4px] bg-interactive-subtle" : "self-start rounded-bl-[4px] bg-surface-sunken",
              )}
            >
              {!mine && <b className="block text-[11.5px] font-semibold text-interactive">{message.from}</b>}
              {message.body}
            </p>
          );
        })}
      </div>
      <div className={cx(card, "self-start p-0 font-mono text-[12.5px]")}>
        <div className="grid grid-cols-[28px_1fr_1fr_1fr] border-b border-border-default bg-surface-sunken text-text-muted">
          {["", "A", "B", "C"].map((cell, index) => (
            <span key={index} className="border-r border-border-subtle px-2 py-1 last:border-r-0">
              {cell}
            </span>
          ))}
        </div>
        {[now.sheet.head, ...now.sheet.rows].map((cells, row) => (
          <div
            key={row}
            className={cx(
              "grid grid-cols-[28px_1fr_1fr_1fr] border-b border-border-subtle last:border-b-0",
              row - 1 === now.sheet.wrong && "bg-[#fdecec] dark:bg-[#3a2020]",
            )}
          >
            <span className="border-r border-border-subtle bg-surface-sunken px-2 py-1 text-text-muted">{row + 1}</span>
            {cells.map((cell, index) => (
              <span key={index} className={cx("min-w-0 border-r border-border-subtle px-2 py-1 break-words last:border-r-0", row === 0 && "font-semibold")}>
                {cell}
              </span>
            ))}
          </div>
        ))}
      </div>
      <div className={cx(shape, "self-start bg-surface-tint-warm")}>
        <b className="mb-1.5 block text-[14px] font-semibold">{now.memo.title}</b>
        {now.memo.lines.map((line) => (
          <p key={line} className="m-0 text-[13.5px] leading-[1.6]">
            {line}
          </p>
        ))}
      </div>
    </div>
  );
}

/** Met Kordis: the same answers on one list, with how long each person holds the job. A picture: the text is in nextText. */
function Tidy() {
  const text = useText();
  const yes = answers.rows.filter((row) => row.yes).length;
  return (
    <div aria-hidden="true" className="grid gap-3 min-[861px]:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <div className={card}>
        <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2 border-b border-border-default pb-2">
          <b className="text-[14px] font-semibold">{text("site.companies.ba.answers")}</b>
          <small className="text-[12.5px] text-text-muted">
            {text("site.companies.ba.shift", { role: answers.role, day: answers.day, places: answers.places })}
          </small>
        </div>
        <ul className="m-0 list-none p-0">
          {answers.rows.map((row) => (
            <li key={row.name} className={cx("flex items-center gap-3 border-t border-border-faint py-2 first:border-t-0", !row.yes && "opacity-60")}>
              <Avatar name={row.name} tone={row.tone} />
              <div className="min-w-0 flex-1">
                <b className="block truncate text-[13.5px] font-semibold">{row.name}</b>
                <small className="block text-[12px] leading-[1.4] text-text-muted">
                  {row.supplier && `${text("site.companies.ba.via", { supplier: row.supplier })} · `}
                  {text(row.yes ? "site.companies.ba.yes" : "site.companies.ba.no", { days: row.days })}
                </small>
              </div>
              <span
                className={cx(
                  "flex-none rounded-full px-2.5 py-1 text-[11.5px] font-semibold whitespace-nowrap",
                  !row.yes ? "text-text-muted" : row.busyFrom ? "bg-surface-sunken text-text-secondary" : "bg-interactive-subtle text-interactive",
                )}
              >
                {!row.yes
                  ? text("site.companies.ba.noShort")
                  : row.busyFrom
                    ? text("site.companies.ba.busy", { time: row.busyFrom })
                    : text("site.companies.ba.holds", { until: row.until! })}
              </span>
            </li>
          ))}
        </ul>
      </div>
      <div className={cx(card, "flex flex-col gap-3 self-start")}>
        <p className="m-0 text-[15px] leading-6">
          <b className="text-[clamp(1.5rem,2.4vw,1.9rem)] font-semibold tracking-[-0.02em]">
            {text("site.companies.ba.count", { yes: Math.min(yes, answers.places), places: answers.places })}
          </b>
        </p>
        <p className="m-0 text-[13.5px] leading-[1.5] text-text-secondary">
          {text("site.companies.ba.sub", { no: answers.no, part: answers.part.name, time: answers.part.time })}
        </p>
        <p className="m-0 flex gap-2 border-t border-border-faint pt-3 text-[13px] leading-[1.5] text-text-secondary">
          <BellRing aria-hidden="true" size={16} className="mt-0.5 flex-none text-interactive" />
          {text("site.companies.ba.notice", answers.notice)}
        </p>
      </div>
    </div>
  );
}

/** Herken je dit? on Voor bedrijven: the answers for za 16 jan, as they go now and in Kordis (A11 3.2). */
export function AnswersBeforeAfter() {
  const text = useText();
  return (
    <BeforeAfter
      label={text("site.companies.ba.label")}
      nowLabel={text("site.companies.ba.now")}
      nextLabel={text("site.companies.ba.kordis")}
      sample={text("site.companies.ba.sample")}
      nowText={text("site.companies.ba.now.sr")}
      nextText={text("site.companies.ba.kordis.sr")}
      now={<Mess />}
      next={<Tidy />}
    />
  );
}
