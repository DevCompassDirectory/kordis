// The week of the agenda (G1 3.1): seven days, Monday first, each with what is on it. In the core these
// are days; times come with the shifts of Planning (G1 8).
import { formatShortDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { cx } from "~/core/ui";
import { type AgendaItem, onDay, weekOf } from "~/modules/agenda/agenda";
import { AgendaChip } from "~/modules/agenda/components/AgendaChip";

export interface WeekViewProps {
  anchor: string;
  items: AgendaItem[];
  today: string;
  linkJobs: boolean;
  onProject: (item: AgendaItem) => void;
}

export function WeekView({ anchor, items, today, linkJobs, onProject }: WeekViewProps) {
  const text = useText();
  return (
    <ol data-agenda-view="week" className="m-0 grid list-none grid-cols-1 overflow-hidden rounded-lg border border-border-subtle bg-surface-raised p-0 sm:grid-cols-7">
      {weekOf(anchor).map((day, i) => {
        const on = items.filter((item) => onDay(item, day));
        return (
          <li key={day} data-day={day} className={cx("flex min-h-32 min-w-0 flex-col gap-1.5 p-2", i > 0 && "border-t border-border-subtle sm:border-t-0 sm:border-l")}>
            <h3 className={cx("m-0 text-[12px] leading-5 font-medium first-letter:uppercase", day === today ? "text-interactive" : "text-text-muted")}>
              {formatShortDay(day)}
              {day === today && <span className="sr-only">, {text("agenda.today")}</span>}
            </h3>
            {on.map((item) => (
              <AgendaChip key={item.key} item={item} linkJobs={linkJobs} onProject={onProject} wrap />
            ))}
          </li>
        );
      })}
    </ol>
  );
}
