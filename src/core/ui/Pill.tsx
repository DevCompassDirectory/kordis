import type { ReactNode } from "react";
import { cx } from "./focus";

export interface PillProps {
  /** Brand for what runs, the accents for a kind of thing. Never for an error, a warning or an outcome. */
  tone?: "neutral" | "brand" | "pink" | "sky" | "lila";
  /** A dot before the text, for a stand. */
  dot?: boolean;
  className?: string;
  children: ReactNode;
}

const tones = {
  neutral: "bg-surface-side text-text-secondary border-transparent",
  brand: "bg-interactive-subtle text-interactive-hover border-transparent",
  pink: "bg-accent-pink-bg text-accent-pink-fg border-transparent",
  sky: "bg-accent-sky-bg text-accent-sky-fg border-transparent",
  lila: "bg-accent-lila-bg text-accent-lila-fg border-transparent",
};

/**
 * A small label (KORDIS-DESIGN 4.3 and 2.6). It never breaks over two lines and never shrinks: a long
 * text is cut with an ellipsis. An outcome has its own OutcomePill with a border; a Pill never has one.
 */
export function Pill({
  tone = "neutral",
  dot = false,
  className,
  children,
}: PillProps) {
  return (
    <span
      data-pill={tone}
      className={cx(
        "inline-flex h-[22px] max-w-full flex-none items-center gap-1.5 rounded-full border px-2 text-[12px] leading-none font-medium whitespace-nowrap",
        tones[tone],
        className,
      )}
    >
      {dot && (
        <span
          aria-hidden="true"
          className="size-1.5 flex-none rounded-full bg-current"
        />
      )}
      <span className="min-w-0 truncate">{children}</span>
    </span>
  );
}
