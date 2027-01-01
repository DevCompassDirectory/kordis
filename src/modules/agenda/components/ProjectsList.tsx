// The list of the agenda for whoever runs projects (O.57, proef bedrijf/agenda.html): one card per month, "Januari
// 2027" with how many projects, and per project a line with the square in the colour of its stand, the name, the
// days, and on the right filled of needed with the ring or how many people. A line opens the project. Under the
// projects stand his own shifts of that month, as rows of the list of four weeks (G1 3.1): the month shows them too.
import { Link } from "react-router";
import { formatMonth, formatShortDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { Card, cx, focusRing, List } from "~/core/ui";
import type { AgendaItem, AgendaProject } from "~/modules/agenda/agenda";
import { projectCount, projectKind } from "~/modules/agenda/agendaEvents";
import {
  AgendaItemRow,
  agendaListColumns,
} from "~/modules/agenda/components/AgendaItemRow";
import { KindSwatch } from "~/modules/agenda/components/KindSwatch";

export interface ProjectsListProps {
  /** "YYYY-MM". */
  month: string;
  /** The projects that touch the month, in order of their first day. */
  projects: AgendaProject[];
  /** His own shifts that touch the month, in order of their day. */
  shifts?: AgendaItem[];
  /** While the month is loading, nothing is said to be empty and nothing is counted. */
  loading?: boolean;
}

const capital = (words: string) =>
  words.charAt(0).toUpperCase() + words.slice(1);

export function ProjectsList({
  month,
  projects,
  shifts = [],
  loading = false,
}: ProjectsListProps) {
  const text = useText();
  const days = (p: AgendaProject) =>
    p.startsOn === p.endsOn
      ? formatShortDay(p.startsOn)
      : text("common.periodShort", {
          from: formatShortDay(p.startsOn),
          to: formatShortDay(p.endsOn),
        });
  return (
    <div data-agenda-view="list">
      <Card
        title={capital(formatMonth(month))}
        count={
          loading
            ? undefined
            : text("agenda.list.count", { count: projects.length })
        }
        as="h2"
        flush
      >
        {projects.length === 0 && shifts.length === 0 ? (
          !loading && (
            <p
              data-agenda-empty=""
              className="m-0 px-4 py-5 text-center text-[13px] leading-5 text-text-secondary sm:px-5"
            >
              {text("agenda.empty.period")}
            </p>
          )
        ) : (
          <>
            {projects.length > 0 && (
              <ul className="m-0 list-none p-0">
                {projects.map((p, i) => (
                  <li
                    key={p.id}
                    className={cx(i > 0 && "border-t border-border-faint")}
                  >
                    <Link
                      to={href("projectRoles", { id: p.id })}
                      data-agenda-item="project"
                      data-kind={projectKind(p)}
                      className={cx(
                        focusRing,
                        "group flex min-w-0 items-center gap-3 px-4 py-3 text-text-primary no-underline hover:bg-surface-sunken sm:px-5",
                      )}
                    >
                      <KindSwatch kind={projectKind(p)} />
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="truncate text-[14px] leading-5 font-semibold group-hover:text-interactive">
                          {p.name}
                        </span>
                        <span className="text-[12.5px] leading-5 text-text-secondary tabular-nums">
                          {days(p)}
                        </span>
                      </span>
                      <span className="flex flex-none items-center gap-1.5 text-[13px] leading-5 text-text-secondary tabular-nums">
                        {p.open > 0 && (
                          <>
                            <i
                              aria-hidden="true"
                              className="block size-2 rounded-full border-2 border-interactive bg-surface"
                            />
                            <span className="sr-only">
                              {text("agenda.cal.open")}
                            </span>
                          </>
                        )}
                        {projectCount(text, p)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {shifts.length > 0 && (
              <div
                data-agenda-shifts=""
                className={cx(
                  projects.length > 0 && "border-t border-border-faint",
                )}
              >
                <List columns={agendaListColumns} bare>
                  {shifts.map((item) => (
                    <AgendaItemRow
                      key={item.key}
                      item={item}
                      linkJobs={false}
                    />
                  ))}
                </List>
              </div>
            )}
          </>
        )}
      </Card>
    </div>
  );
}
