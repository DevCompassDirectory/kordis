// The list of the agenda for a sole trader and an employee (G1 3.1): four weeks from the Monday you look from, per
// week what is on it. On a phone it opens first (G1 5), so a sole trader sees where he works next week and for whom.
// Until O.73; whoever runs projects has the list per month (ProjectsList).
import { addDays } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { List, ListGroup } from "~/core/ui";
import {
  type AgendaItem,
  listWeeks,
  weekNumber,
  weekOf,
} from "~/modules/agenda/agenda";
import {
  AgendaItemRow,
  agendaListColumns,
} from "~/modules/agenda/components/AgendaItemRow";

export interface ListViewProps {
  from: string;
  items: AgendaItem[];
  linkJobs: boolean;
}

export function ListView({ from, items, linkJobs }: ListViewProps) {
  const text = useText();
  const weeks = Array.from({ length: listWeeks }, (_, i) =>
    weekOf(addDays(from, i * 7)),
  );

  return (
    <div data-agenda-view="list">
      <List columns={agendaListColumns}>
        {weeks.map((week) => {
          const on = items.filter(
            (item) => item.startsOn <= week[6]! && item.endsOn >= week[0]!,
          );
          return (
            <ListGroup
              key={week[0]}
              heading="h3"
              title={text("agenda.week.title", {
                number: weekNumber(week[0]!),
              })}
            >
              {on.length === 0 ? (
                <li className="px-4 py-3 text-[13px] text-text-muted sm:col-span-full">
                  {text("agenda.empty.period")}
                </li>
              ) : (
                on.map((item) => (
                  <AgendaItemRow
                    key={`${item.key}-${week[0]}`}
                    item={item}
                    linkJobs={linkJobs}
                  />
                ))
              )}
            </ListGroup>
          );
        })}
      </List>
    </div>
  );
}
