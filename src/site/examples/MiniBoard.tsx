import { useText } from "~/core/i18n/useText";
import { cx, focusRing } from "~/core/ui";
import { type BoardState, type EBoardRow, eBoard, eBoardDays } from "./fixtures";
import { openStripes } from "./MiniSlot";

const bar: Record<BoardState, string> = {
  fixed: "bg-interactive text-on-interactive",
  provisional: "bg-surface-tint text-interactive ring-[1.5px] ring-border-tint ring-inset",
  open: cx(openStripes, "text-text-muted ring-1 ring-border-subtle ring-inset"),
  // Two projects at once is a clash to notice, not a danger: a dark line of 2 and a small mark, no red (B.9 6).
  double: "bg-surface text-text-primary ring-2 ring-text-primary ring-inset",
};

const label: Record<BoardState, "site.example.state.fixed" | "site.example.state.provisional" | "site.example.state.open" | "site.example.state.double"> = {
  fixed: "site.example.state.fixed",
  provisional: "site.example.state.provisional",
  open: "site.example.state.open",
  double: "site.example.state.double",
};

function DoubleMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 12 12" className="mr-1 inline size-3 flex-none align-[-1px]">
      <rect x="1" y="1" width="7" height="7" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <rect x="4" y="4" width="7" height="7" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

const overlaps = (row: EBoardRow) => row.bars.some((a, i) => row.bars.some((b, j) => i < j && a.from <= b.to && b.from <= a.to));

/**
 * The Planbord of one week in a window (a-board): a row per person, a bar per project, and a row of
 * open places. It scrolls sideways on a narrow screen, with a label, and has a legend under it.
 * Decorative (beside Inloggen, O.30): hidden from a screen reader, not focusable, cut off at the edge,
 * without a legend.
 */
export function MiniBoard({ rows = eBoard, days = eBoardDays, decorative = false }: { rows?: EBoardRow[]; days?: string[]; decorative?: boolean }) {
  const text = useText();
  const grid = "grid grid-cols-[140px_repeat(7,minmax(80px,1fr))] items-center gap-x-1.5";
  const states: BoardState[] = ["fixed", "provisional", "open", "double"];
  return (
    <div data-board="" aria-hidden={decorative || undefined}>
      <div
        {...(decorative ? {} : { tabIndex: 0, role: "region", "aria-label": text("site.example.window.board") })}
        className={cx("rounded-[14px] bg-surface shadow-window", decorative ? "overflow-hidden" : cx("overflow-x-auto", focusRing))}
      >
        <div aria-hidden="true" data-board-inner="" className="min-w-[820px] px-3.5 pt-2.5 pb-3.5 text-[13px] text-text-primary">
          <div data-board-head="" className={grid}>
            <span />
            {days.map((day) => (
              <span key={day} className="px-2 py-1.5 text-[12px] text-text-muted">
                {day}
              </span>
            ))}
          </div>
          {rows.map((row, index) => {
            const two = overlaps(row);
            return (
              <div key={index} data-board-row="" className={cx(grid, "border-t border-border-faint py-1.5", two ? "min-h-[72px]" : "min-h-[46px]")}>
                <span data-board-name="" className="col-start-1 row-start-1 truncate px-2 font-semibold">
                  {row.name ?? text("site.example.state.open")}
                </span>
                {row.bars.map((item, at) => (
                  <i
                    key={at}
                    data-bar={item.state}
                    style={{ gridColumn: `${item.from + 1} / ${item.to + 2}` }}
                    className={cx(
                      "row-start-1 min-w-0 truncate rounded-lg px-2.5 py-1.5 font-semibold not-italic",
                      bar[item.state],
                      two && (at === 0 ? "self-start" : "self-end"),
                    )}
                  >
                    {item.state === "double" && <DoubleMark />}
                    {item.label}
                  </i>
                ))}
              </div>
            );
          })}
        </div>
      </div>
      {!decorative && (
        <div data-board-legend="" className="mt-3.5 flex flex-wrap items-center gap-x-[18px] gap-y-2 text-[13px] text-text-secondary">
          {states.map((state) => (
            <span key={state} className="inline-flex items-center gap-2 whitespace-nowrap">
              <i aria-hidden="true" className={cx("inline-block h-3 w-[22px] rounded-[4px]", bar[state])} />
              {text(label[state])}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
