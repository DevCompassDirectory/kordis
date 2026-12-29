import { useText } from "~/core/i18n/useText";
import { Section } from "~/site/blocks/Section";
import { Avatar } from "./Avatar";
import { exampleCard } from "./card";
import { leave } from "./fixtures";

/** Meldt iemand zich af (a-two a-flip, warm tint): the leave of Mark with the one he puts forward, and your choice. */
export function LeaveBlock() {
  const text = useText();
  const pick = "rounded-[9px] px-[13px] py-2 text-[14px] font-semibold whitespace-nowrap";
  return (
    <Section
      layout="two"
      flip
      line
      tint="warm"
      title={text("site.home.leave.title")}
      lead={text("site.home.leave.body")}
      media={
        <div data-example="leave" className={exampleCard}>
          <div className="flex min-w-0 items-center gap-2.5">
            <Avatar name={leave.name} />
            <div className="min-w-0">
              <b className="block text-[13.5px] font-semibold">{text("site.home.leave.who", { name: leave.name })}</b>
              <small className="block text-[12px] text-text-muted">{leave.shift}</small>
            </div>
          </div>
          <p className="m-0 mt-3.5 mb-4 border-l-2 border-border-default pl-3 text-[15px] text-text-secondary">{leave.quote}</p>
          {/* A picture of the two choices, not buttons: the page itself does nothing with them. */}
          <div className="flex flex-wrap gap-2">
            <span className={`${pick} bg-interactive text-text-inverse`}>{text("site.home.leave.take", { name: leave.instead })}</span>
            <span className={`${pick} bg-surface text-text-primary ring-1 ring-inset ring-border-default`}>{text("site.home.leave.other")}</span>
          </div>
        </div>
      }
    />
  );
}
