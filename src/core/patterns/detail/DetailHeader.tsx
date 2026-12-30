import type { ReactNode } from "react";
import { Avatar } from "~/core/ui";

export interface DetailHeaderProps {
  /** The name, which is the h1 of a detail page outside PageShell. Inside PageShell, PageShell owns the h1. */
  name: string;
  /** What stands before the name: the photo or initials of a person, or a purple tile for a project or a job. */
  lead?: "avatar" | "tile";
  /** The photo of the person, with lead avatar. */
  src?: string;
  /** Up to two letters on the tile, from the name when empty. */
  mono?: string;
  /** The stand: a Pill or a StatusChip. */
  stand?: ReactNode;
  /** The buttons on the right, such as Chat and the menu Meer. */
  actions?: ReactNode;
  /** A line under the name: dates, place. */
  meta?: ReactNode;
  as?: "h1" | "h2";
}

function letters(name: string): string {
  const words = name.split(/[\s,]+/).filter(Boolean);
  return ((words[0]?.[0] ?? "") + (words[1]?.[0] ?? "")).toUpperCase();
}

/**
 * The head of a detail page (O.40, .phd and .khead in the proef): an avatar of 52 or a purple tile of 48, the name
 * with the line under it, and the stand and the actions on the right. On a phone the actions take the whole width.
 */
export function DetailHeader({ name, lead = "tile", src, mono, stand, actions, meta, as: Heading = "h2" }: DetailHeaderProps) {
  return (
    <div data-detail-header="" className="flex min-w-0 flex-wrap items-center gap-x-3.5 gap-y-3">
      {lead === "avatar" ? (
        <Avatar name={name} src={src} size="xl" />
      ) : (
        <span aria-hidden="true" className="grid size-12 flex-none place-items-center rounded-[10px] bg-interactive text-[15px] font-bold text-on-interactive">
          {mono ?? letters(name)}
        </span>
      )}
      <div className="min-w-0 flex-1">
        <Heading className="m-0 text-[22px] leading-7 font-semibold tracking-[-0.01em] [overflow-wrap:anywhere]">{name}</Heading>
        {meta && <div className="mt-0.5 text-[13px] leading-5 text-text-secondary">{meta}</div>}
      </div>
      {(stand || actions) && (
        <div className="flex flex-none items-center gap-2 max-sm:w-full max-sm:[&>button]:flex-1">
          {stand}
          {actions}
        </div>
      )}
    </div>
  );
}
