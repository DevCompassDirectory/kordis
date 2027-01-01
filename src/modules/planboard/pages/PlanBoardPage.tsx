// J5 Het Planbord (O.58, proef bedrijf/planbord.html): over all projects, who stands where in a week. Where places
// are still open, and who stands on two places at once. The board shows; solving happens in the project (J5 4): no
// action here changes anything. The week, the view and the filters live in the address, so a link keeps what you
// saw. Only owner and planner reach this page (the route, RequirePlanBoard).
import "~/core/i18n/planBoard";
import "~/core/i18n/planning";
import { useMemo } from "react";
import { useSearchParams } from "react-router";
import { useActiveParty } from "~/core/auth/activeParty";
import { HelpTip } from "~/core/content/HelpTip";
import { today } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { FilteredEmpty, WeekNav } from "~/core/patterns";
import { href } from "~/core/routing/paths";
import { Button, Card, EmptyState, ErrorState, InlineNotice, Select, Skeleton, Tabs, TextInput } from "~/core/ui";
import {
  allFilled,
  type Board,
  boardCount,
  boardEmpty,
  type BoardFilter,
  clashLines,
  filterFromAddress,
  filterShifts,
  openBundles,
  overLines,
  personGroups,
  projectRows,
  roleNames,
  type Show,
  useBoard,
  weekDays,
  weekFromAddress,
  type Who,
} from "~/modules/planboard/board";
import { DayList } from "~/modules/planboard/components/DayList";
import { OpenList } from "~/modules/planboard/components/OpenList";
import { PersonBoard } from "~/modules/planboard/components/PersonBoard";
import { ProjectBoard } from "~/modules/planboard/components/ProjectBoard";
import { countLine } from "~/modules/planboard/components/words";

type View = "person" | "project";

/** Old links had ?open=1, ?botsing=1 and ?rol=: they read as ?toon= and go out of the address on the next change. */
const oldKeys = ["open", "botsing", "rol"];

export default function PlanBoardPage() {
  const text = useText();
  const party = useActiveParty();
  const orgId = party.status === "ready" ? party.party.orgId : null;
  const [params, setParams] = useSearchParams();
  const from = weekFromAddress(params.get("week"), today());
  const board = useBoard(orgId, from);
  const view: View = params.get("weergave") === "project" ? "project" : "person";

  const setParam = (key: string, value: string | null) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        for (const old of oldKeys) next.delete(old);
        if (value) next.set(key, value);
        else next.delete(key);
        return next;
      },
      { preventScrollReset: true, replace: key === "zoek" },
    );

  const data = board.data ?? null;
  const count = useMemo(() => (data ? boardCount(data) : null), [data]);

  return (
    <div data-page="plan-board">
      <PageShell
        title={text("planBoard.title")}
        width="wide"
        primaryAction={null}
        beside={<WeekNav from={from} unit="week" onChange={(monday) => setParam("week", monday)} />}
        notice={count && allFilled(count) ? <InlineNotice title={text("planBoard.count.allFilled")} /> : undefined}
      >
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
          <BoardBody board={data} view={view} params={params} setParam={setParam} count={count!} />
        )}
      </PageShell>
    </div>
  );
}

function BoardBody({
  board,
  view,
  params,
  setParam,
  count,
}: {
  board: Board;
  view: View;
  params: URLSearchParams;
  setParam: (key: string, value: string | null) => void;
  count: NonNullable<ReturnType<typeof boardCount>>;
}) {
  const text = useText();
  const days = weekDays(board.from);
  const names = useMemo(() => roleNames(board), [board]);
  const projects = useMemo(() => new Map(board.projects.map((p) => [p.id, p.name])), [board]);
  const projectName = (id: string) => projects.get(id) ?? "";
  const roleName = (id: string) => names.get(id) ?? "";
  const filter: BoardFilter = filterFromAddress(params, new Set(projects.keys()));
  const clashes = useMemo(() => clashLines(board), [board]);
  const bundles = useMemo(() => openBundles(board), [board]);
  const over = useMemo(() => overLines(board), [board]);
  const groups = personGroups(board, filter);
  const rows = projectRows(board, filter);
  const shifts = filterShifts(board, filter);
  const active = filter.search !== "" || filter.project !== null || filter.who !== null || filter.show !== "all";
  const reset = () => {
    for (const key of ["zoek", "project", "wie", "toon"]) setParam(key, null);
  };
  const nothing = view === "person" ? groups.length === 0 : rows.length === 0;
  const empty = (
    <Card>
      <FilteredEmpty onReset={reset} />
    </Card>
  );

  return (
    <div className="flex flex-col gap-4">
      <p data-count="" className="m-0 text-[14px] leading-[22px] text-text-secondary">
        {countLine(text, count)}{" "}
        <HelpTip text={text("planBoard.count.help")} article="planbord" />
      </p>
      <OpenList clashes={clashes} bundles={bundles} over={over} projectName={projectName} roleName={roleName} />
      <div data-toolbar="" className="flex flex-wrap items-center gap-2">
        <div className="max-[700px]:hidden" data-view-switch="">
          <Tabs
            variant="segmented"
            tabs={[
              { key: "person", label: text("planBoard.view.person") },
              { key: "project", label: text("planBoard.view.project") },
            ]}
            active={view}
            onChange={(key) => setParam("weergave", key === "project" ? "project" : null)}
          />
        </div>
        <div className="max-[700px]:flex-[1_1_100%] [&>label]:w-full">
          <TextInput
            name="zoek"
            value={filter.search}
            onChange={(value) => setParam("zoek", value || null)}
            search={{ label: text("planBoard.search"), placeholder: text("planBoard.search") }}
          />
        </div>
        <Select
          name="project"
          size="sm"
          label={text("planBoard.filter.project")}
          value={filter.project ?? ""}
          onChange={(value) => setParam("project", value || null)}
          options={[
            { value: "", label: text("planBoard.filter.project.all") },
            ...board.projects.map((p) => ({ value: p.id, label: p.name })),
          ]}
        />
        <Select<Who | "">
          name="wie"
          size="sm"
          label={text("planBoard.filter.who")}
          value={filter.who ?? ""}
          onChange={(value) => setParam("wie", value || null)}
          options={[
            { value: "", label: text("planBoard.filter.who.all") },
            { value: "staff", label: text("planBoard.filter.who.staff") },
            { value: "workers", label: text("planBoard.filter.who.workers") },
            { value: "crew", label: text("planBoard.filter.who.crew") },
          ]}
        />
        <Select<Show>
          name="toon"
          size="sm"
          label={text("planBoard.filter.show")}
          value={filter.show}
          onChange={(value) => setParam("toon", value === "all" ? null : value === "clash" ? "botsing" : value)}
          options={[
            { value: "all", label: text("planBoard.filter.show.all") },
            { value: "open", label: text("planBoard.filter.show.open") },
            { value: "clash", label: text("planBoard.filter.show.clash") },
          ]}
        />
      </div>
      {/* From 700 pixels the grid, with its legend inside the card; on a phone one card per day. */}
      <div className="max-[700px]:hidden">
        {nothing ? (
          empty
        ) : view === "person" ? (
          <PersonBoard groups={groups} days={days} projectName={projectName} roleName={roleName} />
        ) : (
          <ProjectBoard rows={rows} days={days} />
        )}
      </div>
      <div className="min-[700px]:hidden">
        {active && shifts.every((s) => s.people.length === 0) ? (
          empty
        ) : (
          <DayList days={days} shifts={shifts} projectName={projectName} />
        )}
      </div>
    </div>
  );
}
