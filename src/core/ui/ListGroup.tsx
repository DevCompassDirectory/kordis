import type { ReactNode } from "react";
import { cx } from "./focus";
import { subgridRow } from "./List";

export interface ListGroupProps {
  title: string;
  count?: number;
  action?: ReactNode;
  /** The rows of this part of the list. */
  children: ReactNode;
}

/** A heading with a count above a part of a list (COMPONENTS 2). */
export function ListGroup({ title, count, action, children }: ListGroupProps) {
  return (
    <li className={cx("border-b border-border-subtle last:border-b-0", subgridRow)}>
      <div className="flex items-center gap-2 border-b border-border-subtle bg-surface-sunken px-4 py-2 sm:col-span-full">
        <h4 className="m-0 flex-1 text-[13px] leading-5 font-medium">
          {title}
          {count !== undefined && (
            <>
              {" "}
              <span className="ml-1 font-normal text-text-muted tabular-nums">{count}</span>
            </>
          )}
        </h4>
        {action}
      </div>
      <ul className={cx("m-0 list-none p-0", subgridRow)}>{children}</ul>
    </li>
  );
}
