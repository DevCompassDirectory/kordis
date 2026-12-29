import type { ReactNode } from "react";
import { cx } from "./focus";

export interface PillProps {
  /**
   * Neutral for a kind of thing, brand for what is chosen or runs, alert only for what is late (ARCHITECTUUR
   * 3.147). Never for an outcome: that has its own OutcomePill.
   */
  tone?: "neutral" | "brand" | "alert";
  /** A dot before the text, for a stand. */
  dot?: boolean;
  className?: string;
  children: ReactNode;
}

const tones = {
  neutral: "bg-surface-sunken text-text-secondary border-border-faint",
  brand: "bg-interactive-subtle text-interactive border-transparent",
  alert: "bg-danger-bg text-danger-fg border-transparent",
};

/**
 * A small label (KORDIS-DESIGN 4.3, in the style of E since O.6). It never breaks over two lines and never shrinks: a long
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
        "inline-flex h-[22px] max-w-full flex-none items-center gap-1.5 rounded-sm border px-2.5 text-[12.5px] leading-none font-strong whitespace-nowrap",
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
