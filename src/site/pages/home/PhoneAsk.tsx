import { useText } from "~/core/i18n/useText";
import { cx } from "~/core/ui";
import { useReducedMotion } from "~/site/motion";
import { phone } from "./fixtures";

/**
 * The phone in the opening (f-phone): the question of Dijkman to a zzp'er, answered with ja on both days. It
 * plays once when the page opens. On a large screen it stands over the window, on a phone just under it.
 */
export function PhoneAsk({ lift = 0 }: { lift?: number }) {
  const text = useText();
  const reduced = useReducedMotion();
  return (
    <div
      data-phone={reduced ? "still" : "play"}
      aria-hidden="true"
      style={lift ? { translate: `0 ${lift.toFixed(1)}px` } : undefined}
      className={cx(
        "relative z-10 mt-[-48px] mr-3 ml-auto w-[220px] rounded-[30px] bg-[#17152b] p-2.5 shadow-[0_30px_60px_-28px_rgba(23,21,43,.55)] sm:-mt-[72px] sm:w-[236px]",
        "min-[861px]:absolute min-[861px]:right-[clamp(-8px,-1vw,0px)] min-[861px]:bottom-14 min-[861px]:m-0 min-[861px]:w-[258px]",
      )}
    >
      <div className="flex justify-between px-3 pt-1 pb-2 text-[11.5px] text-[#cfccdf]">
        <b className="font-semibold text-white">{text("site.home.phone.app")}</b>
        <span>{phone.time}</span>
      </div>
      <div data-phone-card="" className="flex flex-col gap-2 rounded-[22px] bg-surface-ground px-3.5 pt-4 pb-3.5">
        <small className="text-[12px] text-text-muted">{text("site.home.phone.asks", { org: phone.org })}</small>
        <b className="mb-1 text-[15px] leading-[1.25] font-semibold">{phone.project}</b>
        {phone.shifts.map((shift, index) => (
          <div key={shift.day} className="flex items-center justify-between gap-2.5 rounded-xl bg-surface py-[9px] pr-2.5 pl-3 ring-1 ring-inset ring-border-subtle">
            <span className="text-[13.5px] font-semibold">
              {shift.day}
              <small className="block text-[12px] font-medium text-text-muted">{shift.time}</small>
            </span>
            <i data-phone-yes="" style={{ "--i": index } as React.CSSProperties} className="rounded-[9px] bg-interactive px-3.5 py-1.5 text-[13px] font-semibold text-on-interactive not-italic">
              {text("site.example.ask.yes")}
            </i>
          </div>
        ))}
        <div data-phone-sent="" className="px-0.5 pt-1.5 text-[12.5px] text-text-secondary">
          {text("site.home.phone.sent", { day: phone.until })}
        </div>
      </div>
    </div>
  );
}
