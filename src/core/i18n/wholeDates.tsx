import type { ReactNode } from "react";

/**
 * A sentence with its dates kept whole: a line breaks at a space, never at the hyphen of 24-12-2026. The
 * text stays the same, each date only gets a span of its own.
 */
export function wholeDates(sentence: string): ReactNode[] {
  return sentence.split(/(\d{2}-\d{2}-\d{4})/).map((part, i) =>
    /^\d{2}-\d{2}-\d{4}$/.test(part) ? (
      <span key={i} className="whitespace-nowrap">
        {part}
      </span>
    ) : (
      part
    ),
  );
}
