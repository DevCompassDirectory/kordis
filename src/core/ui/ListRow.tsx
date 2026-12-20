import type { ReactNode } from "react";
import { Link } from "react-router";
import { cx, focusRing } from "./focus";
import { subgridRow } from "./List";

export interface ListRowProps {
  primary: ReactNode;
  /** One value per column. Below 560 pixels they form one line, separated by a dot. */
  secondary?: ReactNode[];
  trailing?: ReactNode;
  /** Makes the whole row a link. */
  href?: string;
  /** Below 560 pixels each value gets its own line instead of one line with dots. */
  stackOnPhone?: boolean;
}

const grid = cx("grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-0.5 px-4 py-3.5", subgridRow);

export function ListRow({ primary, secondary = [], trailing, href, stackOnPhone = false }: ListRowProps) {
  const cells = (
    <>
      {/* Primary is fixed in the first cell, so the values flow into the columns after it. */}
      <div className="col-start-1 row-start-1 min-w-0 text-[14px] leading-5 font-medium">{primary}</div>
      {secondary.length > 0 && (
        <div
          data-list-secondary=""
          className={cx(
            "col-start-1 row-start-2 flex min-w-0 text-[12px] leading-[18px] text-text-muted tabular-nums sm:contents",
            stackOnPhone ? "flex-col gap-0.5" : "flex-wrap",
          )}
        >
          {secondary.map((value, index) => (
            <span
              key={index}
              className={cx(
                "sm:row-start-1 sm:text-[14px] sm:leading-5 sm:text-text-secondary",
                index > 0 && !stackOnPhone && "before:px-1 before:content-['·'] sm:before:content-none",
              )}
            >
              {value}
            </span>
          ))}
        </div>
      )}
      {trailing && (
        <div className="col-start-2 row-span-2 row-start-1 justify-self-end text-[13px] leading-5 text-text-secondary sm:col-start-auto sm:row-span-1">
          {trailing}
        </div>
      )}
    </>
  );

  return (
    <li className={cx("border-b border-border-subtle last:border-b-0", subgridRow)}>
      {href ? (
        <Link to={href} className={cx(grid, "text-inherit no-underline hover:bg-surface-sunken", focusRing, "focus-visible:-outline-offset-2")}>
          {cells}
        </Link>
      ) : (
        <div className={grid}>{cells}</div>
      )}
    </li>
  );
}
