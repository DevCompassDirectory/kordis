import { Lock } from "lucide-react";
import { useText } from "~/core/i18n/useText";
import { cx } from "~/core/ui";
import { BeforeAfter } from "~/site/blocks/BeforeAfter";
import { ask, seen, sven } from "./fixtures";

const card = "min-w-0 rounded-[16px] bg-surface p-4 ring-1 ring-border-subtle ring-inset";
const row = "flex items-baseline justify-between gap-3 border-t border-border-faint py-2 first:border-t-0";
const views = "grid items-start gap-3 min-[861px]:grid-cols-3";
const pill = "flex-none rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold whitespace-nowrap";

/** The answer per shift: the same in both views, because that is what the client sees. */
function Answer({ title }: { title: string }) {
  const text = useText();
  return (
    <div className={card}>
      <b className="mb-1 block text-[14px] font-semibold">{title}</b>
      {ask.shifts.map((shift) => (
        <div key={shift.day} className={row}>
          <span className="text-[13.5px] font-semibold">{shift.day}</span>
          <span className={cx(pill, "bg-interactive-subtle text-interactive")}>{shift.answer === "yes" ? text("site.workers.pane.yes") : shift.other}</span>
        </div>
      ))}
    </div>
  );
}

/** Wat jij ziet: your answer, your own calendar with what is in it, and your passport. A picture: the text is in mine.sr. */
function Mine() {
  const text = useText();
  return (
    <div aria-hidden="true" className={views}>
      <Answer title={text("site.workers.seen.answer")} />
      <div className={card}>
        <b className="mb-1 block text-[14px] font-semibold">{text("site.workers.seen.calendar")}</b>
        {seen.days.map((day) => (
          <div key={day.day} className={row}>
            <span className="flex-none text-[13.5px] font-semibold">{day.day}</span>
            <span className={cx("min-w-0 text-right text-[13px]", day.mine ? "text-text-primary" : "text-text-muted")}>
              {day.mine ?? text("site.workers.seen.free")}
            </span>
          </div>
        ))}
      </div>
      <div className={card}>
        <b className="mb-2 block text-[14px] font-semibold">{text("site.workers.seen.passport")}</b>
        <div className="flex flex-wrap gap-1.5">
          {seen.certificates.map((name) => (
            <span key={name} className="rounded-[9px] bg-surface-sunken px-2.5 py-1 text-[12.5px]">
              {name}
            </span>
          ))}
        </div>
        <small className="mt-3 block border-t border-border-faint pt-2 text-[12.5px] text-text-secondary">
          {text("site.workers.seen.shared", { org: seen.sharedWith })}
        </small>
      </div>
    </div>
  );
}

/** Wat Podium Oost ziet: the same answer, only kan or bezet per day, and no passport. A picture: the text is in theirs.sr. */
function Theirs() {
  const text = useText();
  return (
    <div aria-hidden="true" className={views}>
      <Answer title={text("site.workers.seen.their.answer", { name: sven.first })} />
      <div className={card}>
        <b className="mb-1 block text-[14px] font-semibold">{text("site.workers.seen.their.calendar", { name: sven.first })}</b>
        {seen.days.map((day) => (
          <div key={day.day} className={row}>
            <span className="text-[13.5px] font-semibold">{day.day}</span>
            <span className={cx(pill, day.theirs === "can" ? "bg-interactive-subtle text-interactive" : "bg-surface-sunken text-text-secondary")}>
              {text(day.theirs === "can" ? "site.workers.seen.can" : "site.workers.seen.busy")}
            </span>
          </div>
        ))}
      </div>
      <div className={card}>
        <b className="mb-2 block text-[14px] font-semibold">{text("site.workers.seen.their.passport", { name: sven.first })}</b>
        <p className="m-0 flex gap-2 text-[13px] leading-[1.5] text-text-secondary">
          <Lock aria-hidden="true" size={15} className="mt-0.5 flex-none" />
          {text("site.workers.seen.notShared", { name: sven.first })}
        </p>
      </div>
    </div>
  );
}

/** Wat je opdrachtgever van je ziet (A12 8, first on the page): the same week, as Sven sees it and as Podium Oost sees it. */
export function SeenBy() {
  const text = useText();
  return (
    <BeforeAfter
      label={text("site.workers.seen.label")}
      nowLabel={text("site.workers.seen.mine")}
      nextLabel={text("site.workers.seen.theirs")}
      sample={text("site.workers.seen.sample")}
      nowText={text("site.workers.seen.mine.sr")}
      nextText={text("site.workers.seen.theirs.sr")}
      now={<Mine />}
      next={<Theirs />}
    />
  );
}
