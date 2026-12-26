// Opening a day on F5 shows what is busy in his own calendars that day, with begin and end and the name of the
// calendar (F5 10). No title: Kordis does not keep one. A whole day says the whole day.
import { formatDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { Card } from "~/core/ui";
import type { BusyTime } from "~/modules/agenda/availability";
import { busyLabel } from "~/modules/agenda/components/MonthCalendar";

export function DayBusy({ day, busy }: { day: string; busy: BusyTime[] }) {
  const text = useText();
  return (
    <div data-day-busy={day}>
      <Card title={text("availability.day.title", { date: formatDay(day) })}>
        <ul className="m-0 flex list-none flex-col gap-1 p-0">
          {busy.map((time) => (
            <li
              key={`${time.sourceId}-${time.startsAt}`}
              className="text-[14px] leading-[22px] tabular-nums"
            >
              {busyLabel(text, time)}
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
