import type { ReactNode } from "react";

export interface SystemArtProps {
  /** What the drawing shows, for a screen reader. */
  label: string;
  /** Smaller, in a card: a link page (O.32b) draws in 400 by 270 and shows it at most 300 wide. */
  compact?: boolean;
  children: ReactNode;
}

/**
 * The frame of a drawing on a system page (I01-I03 6): one small joke from the sector, drawn in the
 * lines and colours of the site, without a brand and without text. The colours come from the tokens,
 * so the drawing turns with dark. What moves (air, smoke) moves only when the device allows motion.
 */
export function SystemArt({ label, compact = false, children }: SystemArtProps) {
  return (
    <svg
      data-system-art
      viewBox={compact ? "0 0 400 270" : "0 0 400 260"}
      role="img"
      aria-label={label}
      className={compact ? "mx-auto mb-5 block h-auto w-full max-w-[280px]" : "mx-auto mb-8 block h-auto w-full max-w-[400px]"}
    >
      {children}
    </svg>
  );
}
