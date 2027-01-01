// The month of the agenda (G1 3.2) on the shared MonthCalendar (O.56): whole weeks, Monday first, the items as
// bars over their days in at most three lanes, and "+N meer" under them. Two items on one day stand under each
// other: that is no error, it can be a morning and an evening (G1 5).
import {
  type CalendarEvent,
  type CalendarLegendItem,
  MonthCalendar,
} from "~/core/patterns";
import { EmptyLine } from "~/modules/agenda/components/EmptyLine";

export interface MonthViewProps {
  month: string;
  today: string;
  events: CalendarEvent[];
  blocked?: string[];
  legend?: CalendarLegendItem[];
  onEvent: (event: CalendarEvent, anchor: HTMLElement) => void;
  onMore: (day: string, anchor: HTMLElement) => void;
  /** Nothing in this month: the line stands in the calendar, where the bars would be (G1 5). */
  empty?: string;
}

export function MonthView({
  month,
  today,
  events,
  blocked,
  legend,
  onEvent,
  onMore,
  empty,
}: MonthViewProps) {
  return (
    <div data-agenda-view="month" className="relative">
      <MonthCalendar
        month={month}
        today={today}
        events={events}
        blocked={blocked}
        legend={legend}
        onEvent={onEvent}
        onMore={onMore}
      />
      {empty && <EmptyLine text={empty} />}
    </div>
  );
}
