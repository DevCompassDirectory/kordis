// J5 Het Planbord (P.15): over all projects, who stands where in a week. Where places are still open, and who stands
// on two places at once. The board shows; solving happens in the project (J5 1, 4): no action here changes anything,
// so the page has no primary button. The week lives in the address (?week= the Monday), and so do the filters and
// the view, so a link keeps what you saw. Only owner and planner reach this page (the route, RequirePlanBoard).
import "~/core/i18n/planBoard";
import "~/core/i18n/planning";
import { useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { useActiveParty } from "~/core/auth/activeParty";
import { today } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { FilterBar, FilteredEmpty, WeekNav } from "~/core/patterns";
import { href } from "~/core/routing/paths";
import { useListParams } from "~/core/routing/useListParams";
import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  InlineNotice,
  Skeleton,
  Tabs,
} from "~/core/ui";
import {
  allFilled,
  type Board,
  boardCount,
  boardEmpty,
  type BoardFilter,
  type ClashLine,
  filterShifts,
  openLines,
  personGroups,
  projectRows,
  roleChoices,
  roleNames,
  useBoard,
  weekDays,
  weekFromAddress,
  type Who,
} from "~/modules/planboard/board";
import { ClashChoice } from "~/modules/planboard/components/ClashChoice";
import { DayList } from "~/modules/planboard/components/DayList";
import { Legend } from "~/modules/planboard/components/Legend";
import { OpenList } from "~/modules/planboard/components/OpenList";
import { PersonBoard } from "~/modules/planboard/components/PersonBoard";
import { ProjectBoard } from "~/modules/planboard/components/ProjectBoard";
import { countText } from "~/modules/planboard/components/words";

type View = "person" | "project";

/** The filters in the address: ?project=, ?rol=, ?wie=, ?open=1 and ?botsing=1. The search is ?zoek=. */
const paramDefs = [
  { key: "project", kind: "select" },
  { key: "rol", kind: "select" },
  { key: "wie", kind: "select" },
  { key: "open", kind: "toggle" },
  { key: "botsing", kind: "toggle" },
] as const;

const whos: Who[] = ["staff", "workers", "crew"];

export default function PlanBoardPage() {
  const text = useText();
  const party = useActiveParty();
  const orgId = party.status === "ready" ? party.party.orgId : null;
  const [params, setParams] = useSearchParams();
  const from = weekFromAddress(params.get("week"), today());
  const board = useBoard(orgId, from);
  const view: View =
    params.get("weergave") === "project" ? "project" : "person";

  const setParam = (key: string, value: string | null) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        if (value) next.set(key, value);
        else next.delete(key);
        return next;
      },
      { preventScrollReset: true },
    );

  const data = board.data ?? null;
  const count = useMemo(() => (data ? boardCount(data) : null), [data]);

  return (
    <div data-page="plan-board">
      <PageShell
        title={text("planBoard.title")}
        subtitle={count ? countText(text, count) : undefined}
        width="wide"
        primaryAction={null}
        notice={
          count && allFilled(count) ? (
            <InlineNotice title={text("planBoard.count.allFilled")} />
          ) : undefined
        }
      >
        <div className="flex flex-col gap-4">
          <p className="m-0 max-w-[640px] text-[14px] leading-[22px] text-text-secondary">
            {text("planBoard.lead")}
          </p>
          <WeekNav
            from={from}
            unit="week"
            onChange={(monday) => setParam("week", monday)}
          />
          {board.isError || (board.isSuccess && data === null) ? (
            <ErrorState
              title={text("common.state.failed.title")}
              body={text("common.state.failed.body")}
              onRetry={() => void board.refetch()}
            />
          ) : !data ? (
            <div aria-hidden="true" className="flex flex-col gap-4">
              <Skeleton shape="card" />
              <Skeleton shape="card" />
            </div>
          ) : boardEmpty(data) ? (
            <Card>
              <EmptyState
                title={text("planBoard.empty.title")}
                body={text("planBoard.empty.body")}
                action={
                  <Button variant="secondary" href={href("projects")}>
                    {text("planBoard.empty.link")}
                  </Button>
                }
              />
            </Card>
          ) : (
            <BoardBody
              board={data}
              view={view}
              onView={(next) =>
                setParam("weergave", next === "project" ? "project" : null)
              }
            />
          )}
        </div>
      </PageShell>
    </div>
  );
}

function BoardBody({
  board,
  view,
  onView,
}: {
  board: Board;
  view: View;
  onView: (view: View) => void;
}) {
  const text = useText();
  const list = useListParams(paramDefs);
  const [clash, setClash] = useState<
    (ClashLine & { other: NonNullable<ClashLine["other"]> }) | null
  >(null);
  const days = weekDays(board.from);
  const names = useMemo(() => roleNames(board), [board]);
  const projects = useMemo(
    () => new Map(board.projects.map((p) => [p.id, p.name])),
    [board],
  );
  const projectName = (id: string) => projects.get(id) ?? "";
  const roleName = (id: string) => names.get(id) ?? "";
  const who = list.values.wie;
  const filter: BoardFilter = {
    search: list.search,
    project:
      list.values.project && projects.has(list.values.project)
        ? list.values.project
        : null,
    role: list.values.rol ?? null,
    who: whos.includes(who as Who) ? (who as Who) : null,
    onlyOpen: list.values.open !== null,
    onlyClashes: list.values.botsing !== null,
  };
  const lines = useMemo(() => openLines(board), [board]);
  const groups = personGroups(board, filter);
  const rows = projectRows(board, filter);
  const shifts = filterShifts(board, filter);
  const roles = roleChoices(board);
  const nothing = view === "person" ? groups.length === 0 : rows.length === 0;

  return (
    <>
      <OpenList
        lines={lines}
        projectName={projectName}
        roleName={roleName}
        onClash={setClash}
      />
      <FilterBar
        searchLabel={text("planBoard.search")}
        search={list.search}
        onSearch={list.setSearch}
        filters={[
          {
            key: "project",
            kind: "select",
            label: text("planBoard.filter.project"),
            allLabel: text("planBoard.filter.project.all"),
            options: board.projects.map((p) => ({
              value: p.id,
              label: p.name,
            })),
          },
          ...(roles.length > 0
            ? [
                {
                  key: "rol",
                  kind: "select" as const,
                  label: text("planBoard.filter.role"),
                  allLabel: text("planBoard.filter.role.all"),
                  options: roles.map((r) => ({ value: r, label: r })),
                },
              ]
            : []),
          {
            key: "wie",
            kind: "select",
            label: text("planBoard.filter.who"),
            allLabel: text("planBoard.filter.who.all"),
            options: whos.map((w) => ({
              value: w,
              label: text(`planBoard.filter.who.${w}` as const),
            })),
          },
          {
            key: "open",
            kind: "toggle",
            label: text("planBoard.filter.onlyOpen"),
          },
          {
            key: "botsing",
            kind: "toggle",
            label: text("planBoard.filter.onlyClashes"),
          },
        ]}
        values={list.values}
        onChange={list.set}
        onReset={list.reset}
        action={
          // The view only matters for the grid: a phone has the list per day.
          <div className="max-sm:hidden" data-view-switch="">
            <Tabs
              variant="segmented"
              tabs={[
                { key: "person", label: text("planBoard.view.person") },
                { key: "project", label: text("planBoard.view.project") },
              ]}
              active={view}
              onChange={(key) => onView(key as View)}
            />
          </div>
        }
      />
      {/* From 560 pixels the grid, under it the legend; on a phone the list per day. */}
      <div className="flex flex-col gap-4 max-sm:hidden">
        {nothing ? (
          <Card>
            <FilteredEmpty onReset={list.reset} />
          </Card>
        ) : view === "person" ? (
          <PersonBoard
            groups={groups}
            days={days}
            projectName={projectName}
            roleName={roleName}
          />
        ) : (
          <ProjectBoard rows={rows} days={days} />
        )}
        <Legend />
      </div>
      <div className="flex flex-col gap-4 sm:hidden">
        {list.active && shifts.length === 0 ? (
          <Card>
            <FilteredEmpty onReset={list.reset} />
          </Card>
        ) : (
          <DayList
            days={days}
            shifts={shifts}
            projectName={projectName}
            roleName={roleName}
          />
        )}
        <Legend />
      </div>
      <ClashChoice
        line={clash}
        projectName={projectName}
        onClose={() => setClash(null)}
      />
    </>
  );
}
