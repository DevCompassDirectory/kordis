// E4.4 Historie (step 2.17, FLOWS KE-15). What happened on the project, by whom and when, the newest first,
// in parts of fifty. Filters per person, per kind of event and a period live in the address (COMPONENTS
// 4.12). For owner and planner: a project lead has no tab, and at the address he gets I2. Nothing here can
// be changed, and no row says what an answer was or what came out of a dossier (E4.4 8). The lines stand in one
// card, per day under a band with the day, as the Startpunt; Toon eerdere gebeurtenissen is its footer.
import { useActiveParty } from "~/core/auth/activeParty";
import { hasPermission } from "~/core/auth/permissions";
import { useOwnerName } from "~/core/auth/projectLead";
import { startOfParty } from "~/core/auth/signIn";
import { addDays, formatDay, today } from "~/core/i18n/format";
import "~/core/i18n/notifications";
import "~/core/i18n/projects";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import {
  FilterBar,
  type FilterDef,
  FilteredEmpty,
  groupPerDay,
  splitPeriod,
} from "~/core/patterns";
import { Forbidden } from "~/core/patterns/system";
import { useListParams } from "~/core/routing/useListParams";
import { Card, cx, ErrorState, focusRing, Skeleton } from "~/core/ui";
import { HistoryRow } from "~/modules/projects/components/HistoryRow";
import {
  type HistoryFilters,
  historyGroups,
  isHistoryGroup,
  useProjectHistory,
} from "~/modules/projects/history";
import { useProjectOutlet } from "~/modules/projects/pages/ProjectPage";

const paramDefs = [
  { key: "persoon", kind: "select" },
  { key: "soort", kind: "select" },
  { key: "periode", kind: "period" },
] as const;

function NotAllowed() {
  const party = useActiveParty();
  const ready = party.status === "ready" ? party.party : null;
  const ownerName = useOwnerName(ready?.orgId ?? null);
  if (!ready || ownerName === null) return <Skeleton shape="text" count={3} />;
  return (
    <Forbidden
      reason={{ kind: "role", orgName: ready.name, ownerName }}
      startHref={startOfParty(ready)}
    />
  );
}

export default function ProjectHistoryTab() {
  const party = useActiveParty();
  if (party.status !== "ready") return <Skeleton shape="text" count={3} />;
  if (!hasPermission(party.party.role, "project.history"))
    return <NotAllowed />;
  return <History />;
}

function History() {
  const text = useText();
  const { project } = useProjectOutlet();
  const list = useListParams(paramDefs);
  const period = splitPeriod(list.values.periode ?? null);
  const group = list.values.soort ?? null;
  const filters: HistoryFilters = {
    person: list.values.persoon ?? null,
    group: isHistoryGroup(group) ? group : null,
    from: period.from,
    to: period.to,
  };
  const history = useProjectHistory(project.id, filters);

  if (history.isError) {
    return (
      <ErrorState
        title={text("common.state.failed.title")}
        body={text("common.state.failed.body")}
        onRetry={() => void history.refetch()}
      />
    );
  }
  if (!history.data) {
    return (
      <div aria-hidden="true" className="flex flex-col gap-3">
        <Skeleton shape="text" count={5} />
      </div>
    );
  }
  const pages = history.data.pages;
  // The database refuses anyone but owner and planner of the company of the project.
  if (pages[0] === null) return <NotAllowed />;
  const rows = pages.flatMap((page) => page?.rows ?? []);
  const people = pages[0]?.people ?? [];

  const defs: FilterDef[] = [
    {
      key: "persoon",
      kind: "select",
      label: text("history.filter.person"),
      allLabel: text("history.filter.everyone"),
      options: people.map((person) => ({
        value: person.id,
        label: person.name,
      })),
    },
    {
      key: "soort",
      kind: "select",
      label: text("history.filter.kind"),
      options: historyGroups.map((g) => ({
        value: g,
        label: text(`history.kind.${g}` as TextKey),
      })),
    },
    { key: "periode", kind: "period", label: text("history.filter.period") },
  ];

  // The day stands once, above its lines: today and yesterday in words, as in the chat (J4 3).
  const todayDay = today();
  const dayLabel = (day: string) => {
    if (day === todayDay) {
      const word = text("common.today");
      return word.charAt(0).toUpperCase() + word.slice(1);
    }
    if (day === addDays(todayDay, -1)) return text("notifications.yesterday");
    return formatDay(day);
  };
  const days = groupPerDay(rows.map((row) => ({ sentAt: row.at, row })));

  return (
    <div data-tab="history" className="flex flex-col gap-4">
      {/* What the history does not say stands with the filter, before the lines it is about. */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <FilterBar
          filters={defs}
          values={list.values}
          onChange={list.set}
          onReset={list.reset}
        />
        <p className="m-0 min-w-0 flex-[1_1_18rem] text-[13px] leading-5 text-text-secondary">
          {text("history.note")}
        </p>
      </div>
      {rows.length === 0 && list.active ? (
        <Card>
          <FilteredEmpty onReset={list.reset} />
        </Card>
      ) : (
        <Card
          flush
          footer={
            history.hasNextPage ? (
              // As Alles bekijken under Wat op je wacht on the Startpunt: a quiet word at the left of the footer.
              <button
                type="button"
                disabled={history.isFetchingNextPage}
                aria-busy={history.isFetchingNextPage || undefined}
                onClick={() => void history.fetchNextPage()}
                className={cx(
                  "rounded-sm text-[13px] leading-5 font-medium text-interactive hover:text-interactive-hover disabled:cursor-wait disabled:opacity-60",
                  focusRing,
                )}
              >
                {text("history.more")}
              </button>
            ) : undefined
          }
        >
          <div data-history-list="">
            {days.map((group) => (
              <section
                key={group.day}
                data-history-day={group.day}
                aria-labelledby={`history-day-${group.day}`}
                className="border-b border-border-subtle last:border-b-0"
              >
                <h3
                  id={`history-day-${group.day}`}
                  className="m-0 border-b border-border-subtle bg-surface-sunken px-4 py-2 text-[12px] leading-[18px] font-medium text-text-secondary tabular-nums"
                >
                  {dayLabel(group.day)}
                </h3>
                <ul className="m-0 list-none p-0">
                  {group.messages.map(({ row }) => (
                    <HistoryRow key={row.id} row={row} projectId={project.id} />
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
