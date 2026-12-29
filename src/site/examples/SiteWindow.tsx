import type { ReactNode } from "react";
import { useText } from "~/core/i18n/useText";
import { cx } from "~/core/ui";
import { MiniSide, type MiniNav } from "./MiniSide";

export interface SiteWindowProps {
  /** The name in the bar, such as Festival Zuid. */
  title: string;
  /** What the window shows, for a screen reader. Leave it out only when the text next to it says the same. */
  label?: string;
  /** The side bar of the app with this part current. Without it the window is only the work area. */
  side?: MiniNav;
  children: ReactNode;
  className?: string;
}

/**
 * A window of the app on the site (B.8, a-win): a bar with three grey dots and a name, the side bar
 * of the app and a piece of a screen, drawn at 13,5 pixels. It is drawn after the app, not the app
 * itself, and has the one shadow of the site. Its parts follow the width of the window, not of the
 * screen, so it reads the same full width and in a column: the side bar from 720, Wie kan from 860. The word Voorbeeld is always in the bar. It is an image with a label, or hidden from a screen
 * reader when the text next to it says the same.
 */
export function SiteWindow({ title, label, side, children, className }: SiteWindowProps) {
  const text = useText();
  return (
    <div
      data-window=""
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
      className={cx(
        "@container min-w-0 overflow-hidden rounded-[14px_14px_10px_10px] bg-surface text-[13.5px] leading-[1.4] text-text-primary shadow-window",
        className,
      )}
    >
      <div data-window-bar="" className="flex items-center gap-1.5 border-b border-border-faint bg-surface-sunken px-3.5 py-2.5">
        <i className="size-[9px] rounded-full bg-border-default" />
        <i className="size-[9px] rounded-full bg-border-default" />
        <i className="size-[9px] rounded-full bg-border-default" />
        <span className="ml-2.5 min-w-0 truncate text-[12.5px] text-text-muted">{title}</span>
        {/* Every window says it is an example, also where it stands without a caption (B.8). */}
        <small data-example-label="" className="ml-auto pl-3 text-[12px] whitespace-nowrap text-text-muted">
          {text("site.example.caption")}
        </small>
      </div>
      <div className={cx("grid grid-cols-[minmax(0,1fr)]", side && "@min-[720px]:grid-cols-[190px_minmax(0,1fr)]")}>
        {side && <MiniSide current={side} />}
        <div data-window-main="" className="min-w-0 p-3.5 @min-[480px]:px-[22px] @min-[480px]:pt-[18px] @min-[480px]:pb-[22px]">
          {children}
        </div>
      </div>
    </div>
  );
}
