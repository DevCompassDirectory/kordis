// Uit je eigen agenda (F5 10), after the head: which of his own calendars count, with the name he gave them and
// when they were last fetched, or since when fetching fails. The way to Agenda koppelen (H6) is the action of the
// card. Without his own calendars a line that he can add them, and that he need not.
import { formatMomentDate, formatTime } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { Button, Card } from "~/core/ui";
import type { OwnCalendar } from "~/modules/agenda/availability";

export function OwnCalendarsBlock({ calendars }: { calendars: OwnCalendar[] }) {
  const text = useText();
  const counting = calendars.filter((c) => c.counts);
  const line = (calendar: OwnCalendar) =>
    calendar.errorSince
      ? text("availability.own.row.failed", {
          name: calendar.name,
          date: formatMomentDate(calendar.errorSince),
        })
      : calendar.lastFetchedAt
        ? text("availability.own.row.fetched", {
            name: calendar.name,
            date: formatMomentDate(calendar.lastFetchedAt),
            time: formatTime(calendar.lastFetchedAt),
          })
        : calendar.name;

  return (
    <div data-own-calendars="">
      <Card
        title={text("availability.own.title")}
        action={
          <Button size="sm" href={href("settingsCalendar")}>
            {text("availability.own.link")}
          </Button>
        }
      >
        {calendars.length === 0 ? (
          <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
            {text("availability.own.empty")}
          </p>
        ) : counting.length === 0 ? (
          <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
            {text("availability.own.allOff")}
          </p>
        ) : (
          <div className="flex flex-col gap-2">
            <p className="m-0 text-[14px] leading-[22px] text-text-secondary">
              {text("availability.own.lead")}
            </p>
            <ul className="m-0 flex list-none flex-col gap-1 p-0">
              {counting.map((calendar) => (
                <li
                  key={calendar.id}
                  data-own-calendar={calendar.id}
                  data-failing={calendar.errorSince ? "" : undefined}
                  className="text-[13px] leading-5 text-text-primary"
                >
                  {line(calendar)}
                </li>
              ))}
            </ul>
          </div>
        )}
      </Card>
    </div>
  );
}
