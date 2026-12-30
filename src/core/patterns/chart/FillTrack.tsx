export interface FillTrackProps {
  /** What is fixed: solid purple. */
  firm: number;
  /** What is planned and not confirmed yet: striped, behind firm. */
  tentative?: number;
  total: number;
  /** The count in words for a screen reader. With it the count, such as 9/15, stands at the right. */
  label?: string;
}

/** How much of something is filled (KORDIS-DESIGN 11.2, O.41). It counts, it never judges: never green or orange. */
export function FillTrack({ firm, tentative = 0, total, label }: FillTrackProps) {
  const share = (value: number) => (total > 0 ? Math.min(100, Math.max(0, (value / total) * 100)) : 0);
  return (
    <span data-fill-track="" className="flex items-center gap-3">
      <span aria-hidden="true" className="relative block h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-fill-track">
        {tentative > 0 && <span data-fill="tentative" className="bg-tentative absolute inset-y-0 left-0" style={{ width: `${share(firm + tentative)}%` }} />}
        <span data-fill="firm" className="absolute inset-y-0 left-0 rounded-full bg-interactive" style={{ width: `${share(firm)}%` }} />
      </span>
      {label && (
        <>
          <span aria-hidden="true" className="min-w-9 flex-none text-right text-[12px] leading-4 text-text-secondary tabular-nums">
            {firm + tentative}/{total}
          </span>
          <span className="sr-only">{label}</span>
        </>
      )}
    </span>
  );
}
