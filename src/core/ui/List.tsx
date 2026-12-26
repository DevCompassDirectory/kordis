import {
  createContext,
  type CSSProperties,
  type ReactNode,
  useContext,
  useMemo,
  useRef,
} from "react";

export interface ListProps {
  /**
   * The fixed columns of the grid, as CSS track sizes: one per cell of a row, the primary column first and
   * the trailing one last. A lead (the avatar) shares the first column with primary and needs none of its own.
   */
  columns: readonly string[];
  /** The column headings. Shown from the width where the List is a grid; below that a row is a stacked line. */
  header?: string[];
  children: ReactNode;
  /** Without its own frame, inside a card that already has one (KORDIS-DESIGN 11.2). */
  bare?: boolean;
  /**
   * Up to which width a row stays a stacked line, as on a phone. Default sm (560 pixels). lg (980 pixels) is
   * for a wide list next to the menu of 232 pixels, which has only 280 to 700 pixels for its columns until lg:
   * there the values stand under the name instead of being squeezed into columns (redesign rule 8).
   */
  stackBelow?: ListStack;
}

/** The width from which a List is a grid: sm (560 pixels) or lg (980 pixels). */
export type ListStack = "sm" | "lg";

/**
 * A grid with fixed columns, not flexbox (COMPONENTS 2, KORDIS-DESIGN 4.7). From 560 pixels (or 980 with
 * stackBelow lg) the list is one grid and every row a subgrid of it, so the columns line up in every row and
 * in the header. Below that a row becomes a stacked line: primary on top, the secondary values under it.
 * Written out per breakpoint, so Tailwind finds every class.
 */
export const listWide = {
  sm: {
    list: "sm:grid sm:grid-cols-(--list-columns) sm:gap-x-3",
    subgrid: "sm:col-span-full sm:grid sm:grid-cols-subgrid",
  },
  lg: {
    list: "lg:grid lg:grid-cols-(--list-columns) lg:gap-x-3",
    subgrid: "lg:col-span-full lg:grid lg:grid-cols-subgrid",
  },
} as const;

/** A part of a List that is a subgrid of it from 560 pixels. In a List with stackBelow, use `subgrid` of its context. */
export const subgridRow = listWide.sm.subgrid;

interface ListContextValue {
  /** The number of columns, so a row can say in development when it has more cells than that. */
  columns: number;
  /** Says a mistake in the page in development, once per List, so a list with many such rows says it once. */
  warnOnce: (message: string) => void;
  /** Up to which width a row stays a stacked line (ListProps.stackBelow). */
  stackBelow: ListStack;
  /** The classes that make a part of this List (a row, a group) a subgrid of it, at its breakpoint. */
  subgrid: string;
}

const ListContext = createContext<ListContextValue | null>(null);

/** The List a row or a group stands in, or null outside a List. */
export function useListContext(): ListContextValue | null {
  return useContext(ListContext);
}

export function List({
  columns,
  header,
  children,
  bare = false,
  stackBelow = "sm",
}: ListProps) {
  const style = { "--list-columns": columns.join(" ") } as CSSProperties;
  const warned = useRef(false);
  const count = columns.length;
  const wide = listWide[stackBelow];
  const context = useMemo<ListContextValue>(
    () => ({
      columns: count,
      warnOnce: (message: string) => {
        if (warned.current) return;
        warned.current = true;
        console.error(message);
      },
      stackBelow,
      subgrid: listWide[stackBelow].subgrid,
    }),
    [count, stackBelow],
  );
  return (
    <div
      style={style}
      data-list=""
      data-list-stack={stackBelow === "sm" ? undefined : stackBelow}
      className={`${bare ? "" : "overflow-hidden rounded-lg border border-border-subtle bg-surface-raised "}${wide.list}`}
    >
      {header && (
        <div
          aria-hidden="true"
          data-list-header=""
          className={`hidden border-b border-border-subtle bg-surface-sunken px-4 py-2 text-[12px] font-medium text-text-muted ${wide.subgrid}`}
        >
          {header.map((heading, index) => (
            <span key={index}>{heading}</span>
          ))}
        </div>
      )}
      <ListContext.Provider value={context}>
        <ul className={`m-0 list-none p-0 ${wide.subgrid}`}>{children}</ul>
      </ListContext.Provider>
    </div>
  );
}
