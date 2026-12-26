// The month of the agenda (G1 3.2): whole weeks, Monday first, the items as bars over their days. Two items
// on one day stand under each other: that is no error, it can be a morning and an evening (G1 5).
// The grid itself is the pattern MonthGrid (KORDIS-DESIGN 11.10, D.6).
import { MonthGrid, type MonthGridBar } from "~/core/patterns";
import { type AgendaItem, monthGrid, weekBars } from "~/modules/agenda/agenda";
import { AgendaChip } from "~/modules/agenda/components/AgendaChip";

export interface MonthViewProps {
  month: string;
  items: AgendaItem[];
  today: string;
  linkJobs: boolean;
  onProject: (item: AgendaItem) => void;
  /** Nothing in this month: the line stands in the grid, where the bars would be (G1 5). */
  empty?: string;
}

export function MonthView({
  month,
  items,
  today,
  linkJobs,
  onProject,
  empty,
}: MonthViewProps) {
  const weeks = monthGrid(month);
  // The week in the middle carries the empty line, under its day numbers and across its seven days.
  const middle = weeks[Math.floor((weeks.length - 1) / 2)]?.[0];
  return (
    <div data-agenda-view="month">
      <MonthGrid
        month={month}
        weeks={weeks}
        today={today}
        bars={(week): MonthGridBar[] => {
          if (empty)
            return week[0] === middle
              ? [
                  {
                    key: "empty",
                    start: 0,
                    span: 7,
                    lane: 0,
                    children: (
                      <p
                        data-agenda-empty=""
                        className="m-0 flex justify-center py-1"
                      >
                        <span className="rounded-md bg-surface-raised px-2.5 py-0.5 text-[13px] leading-5 text-text-secondary">
                          {empty}
                        </span>
                      </p>
                    ),
                  },
                ]
              : [];
          return weekBars(items, week).map((bar) => ({
            key: `${bar.item.key}-${week[0]}`,
            start: bar.start,
            span: bar.span,
            lane: bar.lane,
            // The bar keeps a little room at the outer edges of the grid, also when it goes on in the week
            // before or after: its square corner says that. So a bar never touches the line of the grid.
            before: false,
            after: false,
            children: (
              <AgendaChip
                item={bar.item}
                linkJobs={linkJobs}
                onProject={onProject}
                before={bar.before}
                after={bar.after}
              />
            ),
          }));
        }}
      />
    </div>
  );
}
