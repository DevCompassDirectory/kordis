import type { ReactNode } from "react";
import { Link } from "react-router";
import { cx, focusRing } from "~/core/ui";

export interface StatCardProps {
  label: string;
  /** The number, already formatted. A number counts, it never judges (DESIGN 4.4, 11.2). */
  value: string;
  /** A short line under the number, such as 2 deze week. */
  note?: string;
  /** An icon on a small tile in soft purple. The colour says nothing about the number. */
  icon?: ReactNode;
  /** Makes the card a way to the list behind the number. */
  href?: string;
}

/** A number on an overview (KORDIS-DESIGN 11.2). Four stand in a StatRow. */
export function StatCard({
  label,
  value,
  note,
  icon,
  href,
}: StatCardProps) {
  const frame =
    "block min-w-0 rounded-lg border border-border-subtle bg-surface-raised px-3.5 py-3 text-text-primary no-underline";
  const body = (
    <>
      <div className="flex min-w-0 items-center gap-2 text-[12px] leading-4 text-text-secondary">
        {icon && (
          <span
            aria-hidden="true"
            className={cx(
              "grid size-6 flex-none place-items-center rounded-[7px] bg-interactive-subtle text-interactive [&_svg]:size-3.5",
            )}
          >
            {icon}
          </span>
        )}
        <span className="line-clamp-2 min-w-0">{label}</span>
      </div>
      <p className="m-0 mt-1.5 text-[24px] leading-[30px] font-semibold tracking-[-0.02em] tabular-nums">
        {value}
      </p>
      {note && (
        <p className="m-0 line-clamp-2 text-[12px] leading-4 text-text-muted">
          {note}
        </p>
      )}
    </>
  );
  if (href) {
    return (
      <Link
        to={href}
        data-stat=""
        className={cx(frame, "hover:border-border-default", focusRing)}
      >
        {body}
      </Link>
    );
  }
  return (
    <div data-stat="" className={frame}>
      {body}
    </div>
  );
}

/** Four numbers next to each other, two by two on a phone. */
export function StatRow({ children }: { children: ReactNode }) {
  return (
    <div data-stat-row="" className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {children}
    </div>
  );
}
