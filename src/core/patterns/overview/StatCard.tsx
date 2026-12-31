import type { ReactNode } from "react";
import { Link } from "react-router";
import { cx, focusRing } from "~/core/ui";

export interface StatCardProps {
  label: string;
  /** The number, already formatted. A number counts, it never judges (DESIGN 4.4, 11.2). */
  value: string;
  /** A ? after the label (an InfoTip or HelpTip from the module). With href the ? stays its own button above the link. */
  tip?: ReactNode;
  /** A short line under the number, such as 2 deze week; or lines with a link or a small button. */
  note?: ReactNode;
  /** An icon on a small tile in soft purple. The colour says nothing about the number. */
  icon?: ReactNode;
  /** Makes the card a way to the list behind the number. */
  href?: string;
}

/** A number on an overview (KORDIS-DESIGN 11.2). Its three lines sit on the rows of the StatRow, so a label over two lines moves no number. */
export function StatCard({ label, tip, value, note, icon, href }: StatCardProps) {
  const frame =
    "row-span-3 grid min-w-0 grid-rows-subgrid gap-y-0 rounded-[14px] border border-border-subtle bg-surface-raised px-4 py-4 text-text-primary no-underline sm:px-5 sm:py-[18px]";
  const body = (
    <>
      <div className="flex min-w-0 items-start gap-2.5 text-[13.5px] leading-[18px] text-text-secondary">
        {icon && (
          <span aria-hidden="true" className="grid size-[26px] flex-none place-items-center rounded-lg bg-surface-tint text-interactive [&_svg]:size-[15px]">
            {icon}
          </span>
        )}
        <span className={cx("min-w-0", icon ? "pt-1" : null)}>
          {/* With a ? the link is the label, stretched over the card: a button never stands inside a link. */}
          {href && tip ? (
            <Link to={href} className={cx("text-inherit no-underline after:absolute after:inset-0 after:rounded-[14px]", focusRing)}>
              {label}
            </Link>
          ) : (
            label
          )}
          {tip && <span className="relative z-10 ml-1.5 inline-flex align-middle">{tip}</span>}
        </span>
      </div>
      <p className="m-0 mt-3.5 mb-1 text-[clamp(22px,2.1vw,30px)] leading-[1.1] font-[620] tracking-[-0.025em] whitespace-nowrap tabular-nums">{value}</p>
      <div className="text-[13px] leading-[18px] text-text-muted">{note}</div>
    </>
  );
  if (href && !tip) {
    return (
      <Link to={href} data-stat="" className={cx(frame, "hover:border-border-strong", focusRing)}>
        {body}
      </Link>
    );
  }
  return (
    <div data-stat="" className={cx(frame, href && "relative hover:border-border-strong")}>
      {body}
    </div>
  );
}

/** Four numbers next to each other from 1100 pixels, two by two below. */
export function StatRow({ children }: { children: ReactNode }) {
  return (
    <div data-stat-row="" className="grid grid-cols-2 gap-3 sm:gap-4 min-[68.75rem]:grid-cols-4">
      {children}
    </div>
  );
}
