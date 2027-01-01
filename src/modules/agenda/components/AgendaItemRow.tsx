// One row of an agenda list (G1 3.1): the icon and what it is, its days, and for a project who stands on it. The
// list of four weeks has these rows, and the list per month of whoever runs projects has them under its projects
// for his own shifts (O.57).
import { formatShortDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { ListRow } from "~/core/ui";
import type { AgendaItem } from "~/modules/agenda/agenda";
import {
  itemIcons,
  itemText,
  personLabel,
} from "~/modules/agenda/agendaEvents";

/** Three columns: what it is, the days, and for a project who stands on it. */
export const agendaListColumns = [
  "minmax(0,1.4fr)",
  "minmax(0,1fr)",
  "minmax(0,1fr)",
] as const;

export interface AgendaItemRowProps {
  item: AgendaItem;
  /** A job links to the job (F4): only for the sole trader whose job it is. */
  linkJobs: boolean;
}

export function AgendaItemRow({ item, linkJobs }: AgendaItemRowProps) {
  const text = useText();
  const Icon = itemIcons[item.kind];
  const period =
    item.startsOn === item.endsOn
      ? formatShortDay(item.startsOn)
      : text("agenda.period", {
          from: formatShortDay(item.startsOn),
          to: formatShortDay(item.endsOn),
        });
  const link =
    item.kind === "project" && item.id
      ? href("project", { id: item.id })
      : (item.kind === "job" || item.kind === "pending") && linkJobs && item.id
        ? href("job", { id: item.id })
        : undefined;
  return (
    <ListRow
      href={link}
      primary={
        <span
          data-agenda-item={item.kind}
          className="flex min-w-0 items-center gap-2"
        >
          <Icon
            aria-hidden="true"
            className="h-4 w-4 shrink-0 text-text-muted"
          />
          <span className="min-w-0">{itemText(text, item)}</span>
        </span>
      }
      secondary={[
        period,
        // A supplier's row has a comma of its own ("Podium Crew BV, 5 mensen"), so the rows part with a semicolon.
        item.project
          ? item.project.people
              .map((person) => personLabel(text, person))
              .join("; ")
          : "",
      ]}
      stackOnPhone
    />
  );
}
