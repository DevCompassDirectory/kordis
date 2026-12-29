import { type ReactNode, useEffect } from "react";
import { Link } from "react-router";
import { cx, focusRing } from "./focus";
import { listWide, useListContext } from "./List";

export interface ListRowProps {
  /**
   * An Avatar before primary, in a column of its own inside the first column of the List, so the List needs
   * no extra column for it. Below 560 pixels (or below the stackBelow of the List) the values and trailing
   * start under the name, not under the avatar, and trailing gets a line of its own under the values.
   */
  lead?: ReactNode;
  primary: ReactNode;
  /**
   * One value per column. Stacked (below 560 pixels, or the stackBelow of the List) one line with dots. An
   * empty value ("") keeps its column in the grid, and stacked it is left out, so it leaves no dot and no gap.
   */
  secondary?: ReactNode[];
  /** Always in the last column of the List, also when the row has fewer values than the List has columns. */
  trailing?: ReactNode;
  /** Makes the whole row a link. */
  href?: string;
  /**
   * A control of the row, such as a toggle, in the place of trailing. With href the row stays a link: the link
   * covers the whole row and the control stands above it, so a button never sits inside a link.
   */
  action?: ReactNode;
  /**
   * On the right, before trailing: two lines, a strong part and a grey part, such as a date and its time (O.9).
   * On a phone it goes under the text.
   */
  aside?: { strong: ReactNode; muted?: ReactNode };
  /** Stacked, each value gets its own line instead of one line with dots. */
  stackOnPhone?: boolean;
}

const grid = "items-center gap-x-3 gap-y-0.5 px-4 py-3";

/**
 * The classes that place the cells in the columns of the List, from the width where the List is a grid
 * (stackBelow). Below it they do nothing and the row is the stacked line. Written out per breakpoint, so
 * Tailwind finds every class; both sets are the same apart from the prefix.
 */
const wideCells = {
  sm: {
    subgrid: listWide.sm.subgrid,
    lead: "sm:col-start-1 sm:row-start-1 sm:grid sm:min-w-0 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center sm:gap-x-3",
    secondary: "sm:contents",
    value:
      "sm:row-start-1 sm:text-[14px] sm:leading-5 sm:text-text-secondary max-sm:empty:hidden",
    noDot: "sm:before:content-none",
    trailing: "sm:col-start-auto sm:justify-self-end",
    trailingFits: "sm:row-1 sm:-col-end-1",
    trailingWraps: "sm:row-span-1",
    trailingUnder: "sm:mt-0",
    pad: "sm:px-5 sm:py-[13px]",
    // Stacked, a button goes under the text, on the right, so the text keeps the whole width (O.9).
    buttonUnder:
      "max-sm:has-[[data-button]]:col-span-full max-sm:has-[[data-button]]:col-start-1 max-sm:has-[[data-button]]:row-span-1 max-sm:has-[[data-button]]:row-start-auto max-sm:has-[[data-button]]:mt-2",
    aside:
      "sm:col-start-auto sm:row-start-1 sm:mt-0 sm:justify-self-end sm:text-right",
  },
  lg: {
    subgrid: listWide.lg.subgrid,
    lead: "lg:col-start-1 lg:row-start-1 lg:grid lg:min-w-0 lg:grid-cols-[auto_minmax(0,1fr)] lg:items-center lg:gap-x-3",
    secondary: "lg:contents",
    value:
      "lg:row-start-1 lg:text-[14px] lg:leading-5 lg:text-text-secondary max-lg:empty:hidden",
    noDot: "lg:before:content-none",
    trailing: "lg:col-start-auto lg:justify-self-end",
    trailingFits: "lg:row-1 lg:-col-end-1",
    trailingWraps: "lg:row-span-1",
    trailingUnder: "lg:mt-0",
    pad: "lg:px-5 lg:py-[13px]",
    // Stacked, a button goes under the text, on the right, so the text keeps the whole width (O.9).
    buttonUnder:
      "max-lg:has-[[data-button]]:col-span-full max-lg:has-[[data-button]]:col-start-1 max-lg:has-[[data-button]]:row-span-1 max-lg:has-[[data-button]]:row-start-auto max-lg:has-[[data-button]]:mt-2",
    aside:
      "lg:col-start-auto lg:row-start-1 lg:mt-0 lg:justify-self-end lg:text-right",
  },
} as const;

export function ListRow({
  lead,
  primary,
  secondary = [],
  trailing,
  href,
  action,
  aside,
  stackOnPhone = false,
}: ListRowProps) {
  // A control takes the place of trailing; with a link the link stretches over the row (see action).
  const stretched = Boolean(href && action);
  const end = action ?? trailing;
  const list = useListContext();
  const wide = wideCells[list?.stackBelow ?? "sm"];
  const hasLead = Boolean(lead);
  const hasTrailing = Boolean(end);
  const cells = 1 + secondary.length + (aside ? 1 : 0) + (hasTrailing ? 1 : 0);
  // Stacked, the aside takes the line under the values, and a trailing under the name moves one line down.
  const asideRow = secondary.length > 0 ? 3 : 2;
  const fits = !list || cells <= list.columns;

  // One column per cell (COMPONENTS 2). A cell more than the List has columns is a mistake in the page,
  // not in the data: said in development, never thrown.
  useEffect(() => {
    if (!import.meta.env.DEV || fits || !list) return;
    list.warnOnce(
      `ListRow: ${cells} cells (primary, ${secondary.length} secondary${hasTrailing ? ", trailing" : ""}) in a List of ${list.columns} columns. Give the List one column per cell.`,
    );
  }, [list, fits, cells, secondary.length, hasTrailing]);

  const primaryCell = (
    <div
      className={cx(
        "row-start-1 min-w-0 text-[14.5px] leading-5 font-strong",
        // A plain name takes at most two lines: longer, it ends in an ellipsis and the label keeps its place (O.9).
        typeof primary === "string"
          ? "line-clamp-2 [overflow-wrap:anywhere]"
          : "[overflow-wrap:anywhere]",
        hasLead ? "col-start-2" : "col-start-1",
      )}
    >
      {stretched ? (
        <Link
          to={href!}
          className={cx(
            "text-inherit no-underline after:absolute after:inset-0 focus-visible:outline-none",
            "focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-solid focus-visible:after:outline-focus-ring",
          )}
        >
          {primary}
        </Link>
      ) : (
        primary
      )}
    </div>
  );

  const cellsOfRow = (
    <>
      {/* Primary is fixed in the first cell, so the values flow into the columns after it. With a lead
          the two share that cell from 560 pixels; below it they are the two columns of the row itself. */}
      {hasLead ? (
        <div data-list-lead="" className={cx("contents", wide.lead)}>
          <div className="col-start-1 row-start-1 flex">{lead}</div>
          {primaryCell}
        </div>
      ) : (
        primaryCell
      )}
      {secondary.length > 0 && (
        <div
          data-list-secondary=""
          className={cx(
            "row-start-2 flex min-w-0 text-[12px] leading-[18px] text-text-muted tabular-nums",
            wide.secondary,
            hasLead ? "col-start-2" : "col-start-1",
            stackOnPhone ? "flex-col gap-0.5" : "flex-wrap",
          )}
        >
          {secondary.map((value, index) => (
            <span
              key={index}
              className={cx(
                wide.value,
                index > 0 &&
                  !stackOnPhone &&
                  cx("before:px-1 before:content-['·']", wide.noDot),
              )}
            >
              {value}
            </span>
          ))}
        </div>
      )}
      {aside && (
        <div
          data-list-aside=""
          className={cx(
            "mt-1 min-w-0 text-[13px] leading-[18px]",
            hasLead ? "col-start-2" : "col-start-1",
            asideRow === 3 ? "row-start-3" : "row-start-2",
            wide.aside,
          )}
        >
          <span className="block font-strong text-text-primary">
            {aside.strong}
          </span>
          {aside.muted && (
            <span className="block text-text-muted">{aside.muted}</span>
          )}
        </div>
      )}
      {hasTrailing && (
        <div
          data-list-trailing=""
          className={cx(
            "flex-none text-[13px] leading-5 text-text-secondary",
            // A button in a row is at least 104 wide, so buttons under each other line up (O.9).
            "[&>[data-button]]:min-w-[104px]",
            wide.trailing,
            // As a grid: in the first line and the last column. In a List with too few columns it follows
            // the values as before, so it wraps to a line of its own instead of covering one.
            fits ? wide.trailingFits : wide.trailingWraps,
            stretched && "relative z-[1]",
            // Without a lead it stands on the right of the stacked line; with one it goes under the values,
            // so a button never squeezes the name and its line to a few words.
            hasLead
              ? cx(
                  "col-start-2 mt-2 justify-self-start",
                  wide.trailingUnder,
                  aside
                    ? asideRow === 3
                      ? "row-start-4"
                      : "row-start-3"
                    : secondary.length > 0
                      ? "row-start-3"
                      : "row-start-2",
                )
              : cx(
                  "col-start-2 row-span-2 row-start-1 justify-self-end",
                  wide.buttonUnder,
                ),
          )}
        >
          {end}
        </div>
      )}
    </>
  );

  const rowGrid = cx(
    "grid",
    hasLead ? "grid-cols-[auto_minmax(0,1fr)]" : "grid-cols-[1fr_auto]",
    grid,
    wide.pad,
    wide.subgrid,
  );

  return (
    <li
      className={cx(
        "border-b border-border-faint last:border-b-0",
        wide.subgrid,
      )}
    >
      {stretched ? (
        <div className={cx(rowGrid, "relative hover:bg-surface-sunken")}>
          {cellsOfRow}
        </div>
      ) : href ? (
        <Link
          to={href}
          className={cx(
            rowGrid,
            "text-inherit no-underline hover:bg-surface-sunken",
            focusRing,
            "focus-visible:-outline-offset-2",
          )}
        >
          {cellsOfRow}
        </Link>
      ) : (
        <div className={rowGrid}>{cellsOfRow}</div>
      )}
    </li>
  );
}
