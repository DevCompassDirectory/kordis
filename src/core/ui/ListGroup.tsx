import { type ReactNode, useEffect } from "react";
import { cx } from "./focus";
import { subgridRow, useListContext } from "./List";

export interface ListGroupProps {
  title: string;
  count?: number;
  action?: ReactNode;
  /** The rows of this part of the list. */
  children: ReactNode;
  /**
   * The element of the title. In the app a heading under the page title; in an example on the site,
   * which only shows how the app looks, a plain line so the headings of the page do not skip a level.
   */
  heading?: "h3" | "h4" | "p";
}

/**
 * A heading with a count above a part of a list (COMPONENTS 2). It is an item of a List and belongs inside
 * one: `<List><ListGroup>rows</ListGroup></List>`. A group that would stand on its own on the page is a
 * Card with the title and the count, with a `List bare` in it.
 */
export function ListGroup({
  title,
  count,
  action,
  children,
  heading: Heading = "h4",
}: ListGroupProps) {
  const list = useListContext();
  useEffect(() => {
    if (import.meta.env.DEV && !list)
      console.error(
        "ListGroup: rendered outside a List. Put the group inside a List, or make it a Card with a List bare.",
      );
  }, [list]);
  const subgrid = list?.subgrid ?? subgridRow;
  return (
    // list-none only so a group that is wrongly placed outside a List shows no bullet.
    <li
      className={cx(
        "list-none border-b border-border-faint last:border-b-0",
        subgrid,
      )}
    >
      <div className="col-span-full flex items-center gap-2 border-b border-border-faint bg-surface-sunken px-4 py-2.5">
        <Heading className="m-0 flex-1 text-[13px] leading-5 font-semibold">
          {title}
          {count !== undefined && (
            <>
              {" "}
              <span className="ml-1 font-normal text-text-muted tabular-nums">
                {count}
              </span>
            </>
          )}
        </Heading>
        {action}
      </div>
      <ul className={cx("m-0 list-none p-0", subgrid)}>{children}</ul>
    </li>
  );
}
