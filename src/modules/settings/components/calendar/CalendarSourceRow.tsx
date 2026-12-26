// One of his own calendars (H6 10, punt 2): the name he gave it, the service the address comes from, Telt mee, and
// when Kordis last fetched it, or since when that fails with what he can do. A menu with Naam wijzigen, Adres
// vervangen and Verwijderen. The address itself is never on the page (H6 10, Wat verder belangrijk is).
import { CalendarDays } from "lucide-react";
import { formatMomentDate, formatTime } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { Dropdown, ListRow, Switch } from "~/core/ui";
import type { CalendarSource } from "~/modules/settings/calendarSources";
import { serviceKey } from "~/modules/settings/components/calendar/FindAddress";

const menuButton =
  "inline-flex h-7 items-center rounded-sm border border-transparent px-2 text-[12px] font-medium text-text-secondary hover:bg-surface-sunken hover:text-text-primary";

export interface CalendarSourceRowProps {
  source: CalendarSource;
  onCounts: (counts: boolean) => void;
  onRename: () => void;
  onReplace: () => void;
  onRemove: () => void;
}

export function CalendarSourceRow({
  source,
  onCounts,
  onRename,
  onReplace,
  onRemove,
}: CalendarSourceRowProps) {
  const text = useText();
  const failing = source.counts && source.errorSince !== null;
  const state = !source.counts
    ? text("calendar.source.off")
    : source.lastFetchedAt
      ? text("calendar.source.fetched", {
          date: formatMomentDate(source.lastFetchedAt),
          time: formatTime(source.lastFetchedAt),
        })
      : failing
        ? null
        : text("calendar.source.fetching");

  return (
    <ListRow
      lead={
        <span
          aria-hidden="true"
          className="flex size-7 items-center justify-center rounded-md border border-border-subtle bg-surface-sunken text-text-secondary"
        >
          <CalendarDays className="size-4" />
        </span>
      }
      primary={
        <span
          data-calendar-source={source.id}
          className="flex min-w-0 flex-col"
        >
          <span className="[overflow-wrap:anywhere]">{source.name}</span>
          <span className="text-[12px] leading-[18px] font-normal text-text-muted">
            {text(serviceKey[source.provider])}
            {state && (
              <>
                <span aria-hidden="true" className="px-1">
                  ·
                </span>
                <span className="whitespace-nowrap">{state}</span>
              </>
            )}
          </span>
          {failing && (
            <span
              data-calendar-failing=""
              className="mt-1 flex flex-col text-[13px] leading-5 font-normal text-text-secondary"
            >
              <span>
                {text("calendar.source.failed", {
                  date: formatMomentDate(source.errorSince!),
                })}
              </span>
              <span>{text("calendar.source.failed.what")}</span>
            </span>
          )}
        </span>
      }
      trailing={
        <span className="flex items-center gap-3">
          <Switch
            name={`counts-${source.id}`}
            checked={source.counts}
            onChange={onCounts}
            label={text("calendar.source.counts")}
          />
          <Dropdown
            align="end"
            buttonClassName={menuButton}
            trigger={
              <>
                <span aria-hidden="true" className="text-[16px] leading-none">
                  ⋯
                </span>
                <span className="sr-only">
                  {text("calendar.source.menu", { name: source.name })}
                </span>
              </>
            }
            items={[
              { label: text("calendar.source.rename"), onSelect: onRename },
              { label: text("calendar.source.replace"), onSelect: onReplace },
              {
                label: text("calendar.source.remove"),
                onSelect: onRemove,
                danger: true,
                divider: true,
              },
            ]}
          />
        </span>
      }
    />
  );
}
