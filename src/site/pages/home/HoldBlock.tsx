import { useText } from "~/core/i18n/useText";
import { cx } from "~/core/ui";
import { Section } from "~/site/blocks/Section";
import { Avatar } from "./Avatar";
import { exampleCard } from "./card";
import { hold } from "./fixtures";

/** Je weet tot wanneer een ja geldt (a-two, tint right): the yes of Mark with its date and the notice two days before. */
export function HoldBlock() {
  const text = useText();
  return (
    <Section
      layout="two"
      title={text("site.home.hold.title")}
      lead={
        <>
          <p className="m-0">{text("site.home.hold.body")}</p>
          <p className="m-0 mt-4 max-w-[48ch] text-[15px] text-text-muted">{text("site.home.hold.fine")}</p>
        </>
      }
      media={
        <div data-example="hold">
          <div className={exampleCard}>
            <div className="flex min-w-0 items-center gap-2.5">
              <Avatar name={hold.name} />
              <div className="min-w-0">
                <b className="block text-[13.5px] font-semibold">{hold.name}</b>
                <small className="block text-[12px] text-text-muted">{text("site.example.yesOn", { days: hold.yesOn })}</small>
              </div>
            </div>
            <p className="m-0 mt-[18px] mb-3.5 text-[clamp(1.9rem,3.4vw,2.6rem)] leading-[1.1] font-semibold tracking-[-0.03em]">
              {text("site.example.holdUntil", { day: hold.until })}
            </p>
            <div aria-hidden="true" className="grid grid-cols-7 gap-[5px]">
              {Array.from({ length: hold.days }, (_, day) => (
                <i key={day} className={cx("h-2 rounded", day < hold.held ? "bg-interactive" : "bg-interactive-subtle ring-1 ring-inset ring-border-tint")} />
              ))}
            </div>
          </div>
          <div className="mt-3.5 ml-[clamp(0px,4vw,40px)] flex items-start gap-3 rounded-xl bg-surface px-3.5 py-3 text-[14px] leading-[1.4] shadow-window">
            <svg viewBox="0 0 24 24" aria-hidden="true" className="mt-px size-5 flex-none fill-none stroke-interactive stroke-[1.8] [stroke-linecap:round]">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" />
            </svg>
            <div>
              <b className="block font-semibold">{text("site.home.hold.ping", { name: hold.name })}</b>
              <small className="mt-0.5 block text-[12.5px] text-text-muted">{hold.at}</small>
            </div>
          </div>
        </div>
      }
    />
  );
}
