import { cx } from "./focus";

export interface SkeletonProps {
  shape: "row" | "card" | "text" | "pill";
  count?: number;
}

const shapes = {
  row: "h-12 w-full rounded-sm",
  card: "h-32 w-full rounded-lg",
  text: "h-4 w-3/4 rounded-sm",
  pill: "h-[26px] w-24 rounded-full",
};

/**
 * The shape of what is loading: never a spinner (KORDIS-DESIGN 4.8). The block is aria-busy;
 * the shapes themselves say nothing to a screen reader.
 */
export function Skeleton({ shape, count = 1 }: SkeletonProps) {
  return (
    <div aria-busy="true" className="flex flex-col gap-2">
      {Array.from({ length: count }, (_, index) => (
        <div
          key={index}
          aria-hidden="true"
          data-skeleton={shape}
          className={cx(
            "relative overflow-hidden bg-surface-sunken",
            "after:absolute after:inset-0 after:animate-shimmer after:bg-linear-to-r after:from-transparent after:via-shimmer after:to-transparent",
            shapes[shape],
          )}
        />
      ))}
    </div>
  );
}
