// The list of the agenda (G1 3.1): four weeks from the Monday you look from, per week what is on it. On a
// phone it opens first (G1 5), so a sole trader sees where he works next week and for whom.
import { addDays, formatShortDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { List, ListGroup, ListRow } from "~/core/ui";
import { type AgendaItem, listWeeks, weekNumber, weekOf } from "~/modules/agenda/agenda";
import { itemIcons, itemText } from "~/modules/agenda/components/AgendaChip";

export interface ListViewProps {
  from: string;
  items: AgendaItem[];
  linkJobs: boolean;
}

export function ListView({ from, items, linkJobs }: ListViewProps) {
  const text = useText();
  const weeks = Array.from({ length: listWeeks }, (_, i) => weekOf(addDays(from, i * 7)));
  const period = (item: AgendaItem) =>
    item.startsOn === item.endsOn
      ? formatShortDay(item.startsOn)
      : text("agenda.period", { from: formatShortDay(item.startsOn), to: formatShortDay(item.endsOn) });
  const link = (item: AgendaItem) =>
    item.kind === "project" && item.id
      ? href("project", { id: item.id })
      : (item.kind === "job" || item.kind === "pending") && linkJobs && item.id
        ? href("job", { id: item.id })
        : undefined;

  return (
    <div data-agenda-view="list">
      {/* Three columns: what it is, the days, and for a project who stands on it. */}
      <List columns={["minmax(0,1.4fr)", "minmax(0,1fr)", "minmax(0,1fr)"]}>
        {weeks.map((week) => {
          const on = items.filter((item) => item.startsOn <= week[6]! && item.endsOn >= week[0]!);
          return (
            <ListGroup key={week[0]} heading="h3" title={text("agenda.week.title", { number: weekNumber(week[0]!) })}>
              {on.length === 0 ? (
                <li className="px-4 py-3 text-[13px] text-text-muted sm:col-span-full">{text("agenda.empty.period")}</li>
              ) : (
                on.map((item) => {
                  const Icon = itemIcons[item.kind];
                  return (
                    <ListRow
                      key={`${item.key}-${week[0]}`}
                      href={link(item)}
                      primary={
                        <span data-agenda-item={item.kind} className="flex min-w-0 items-center gap-2">
                          <Icon aria-hidden="true" className="h-4 w-4 shrink-0 text-text-muted" />
                          <span className="min-w-0">{itemText(text, item)}</span>
                        </span>
                      }
                      secondary={[period(item), item.kind === "project" ? (item.people ?? []).join(", ") : ""]}
                      stackOnPhone
                    />
                  );
                })
              )}
            </ListGroup>
          );
        })}
      </List>
    </div>
  );
}
