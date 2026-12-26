// E7 Dossiers, overzicht (step 2.17, FLOWS KE-10 and KE-11): all dossiers of the company, found by name,
// project, period, state and outcome, with a count of what is selected and Exporteren for the locked ones.
// The filters live in the address (useListParams), so a selection can be reloaded and shared. Withdrawn
// dossiers stand under a filter. No total per outcome and no chart (E7 8).
import { useState } from "react";
import { useSearchParams } from "react-router";
import { type ActiveParty, useActiveParty } from "~/core/auth/activeParty";
import { useMaybeHireState } from "~/core/auth/hire";
import { hasPermission } from "~/core/auth/permissions";
import "~/core/i18n/dossiers";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { type FilterDef, FilterBar, FilteredEmpty } from "~/core/patterns";
import { notFound } from "~/core/routing/notFound";
import { href } from "~/core/routing/paths";
import {
  type ListParamDef,
  splitPeriod,
  toggleOn,
  useListParams,
} from "~/core/routing/useListParams";
import { dossierOutcomes, dossierStates } from "~/core/status/enums";
import { statusLabelKey } from "~/core/status/labels";
import {
  Async,
  Button,
  Card,
  EmptyState,
  InlineNotice,
  List,
  Skeleton,
} from "~/core/ui";
import { DossierRow } from "~/modules/dossiers/components/DossierRow";
import {
  ExportReadyNotice,
  SelectionExport,
} from "~/modules/dossiers/components/SelectionExport";
import {
  exportIds,
  maxSelection,
  type OverviewFilters,
  useDossierOverview,
} from "~/modules/dossiers/overview";

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const oneOf = <T extends string>(
  values: readonly T[],
  value: string | null,
): T | undefined =>
  value !== null && (values as readonly string[]).includes(value)
    ? (value as T)
    : undefined;

/** The params of the address, in the Dutch of the address bar. */
const keys = {
  project: "project",
  period: "periode",
  state: "stand",
  outcome: "uitkomst",
  withdrawn: "ingetrokken",
} as const;

const paramDefs: ListParamDef[] = [
  { key: keys.project, kind: "select" },
  { key: keys.period, kind: "period" },
  { key: keys.state, kind: "select" },
  { key: keys.outcome, kind: "select" },
  { key: keys.withdrawn, kind: "toggle" },
];

/** What the database gets from the address. A value that is not one of the choices counts as not set. */
export function filtersFrom(
  values: Record<string, string | null>,
  search: string,
): OverviewFilters {
  const { from, to } = splitPeriod(values[keys.period]);
  const project = values[keys.project] ?? null;
  return {
    search,
    projectId: project && uuid.test(project) ? project : undefined,
    from: from ?? undefined,
    to: to ?? undefined,
    state: oneOf(dossierStates, values[keys.state] ?? null),
    outcome: oneOf(dossierOutcomes, values[keys.outcome] ?? null),
    withdrawn: values[keys.withdrawn] === toggleOn,
  };
}

export default function DossiersPage() {
  const party = useActiveParty();
  if (party.status !== "ready") return <Skeleton shape="card" />;
  return <Dossiers party={party.party} />;
}

function Dossiers({ party }: { party: ActiveParty }) {
  const text = useText();
  const [address] = useSearchParams();
  const [exporting, setExporting] = useState(false);
  const [busy, setBusy] = useState(false);
  const canExport = hasPermission(party.role, "dossier.export");
  const manages = party.role === "owner" || party.role === "planner";
  // After the subscription has ended the page works in full, the export too (E7 5): a notice says so. Only
  // then, so the head has no empty notice under it.
  const hire = useMaybeHireState(manages ? party : null);
  const ended = hire !== null && !hire.canHire && hire.reason !== "no_role";

  // The address only needs the keys; the choices of the project filter come with the list, which gives
  // every project with a dossier you may see, whatever the filter.
  const params = useListParams(paramDefs);
  const list = useDossierOverview(
    party.orgId,
    filtersFrom(params.values, params.search),
  );
  const projects = list.data?.projects ?? [];
  const defs: FilterDef[] = [
    {
      key: keys.project,
      kind: "select",
      label: text("dossiers.filter.project"),
      options: projects.map((p) => ({ value: p.id, label: p.name })),
    },
    { key: keys.period, kind: "period", label: text("dossiers.filter.period") },
    {
      key: keys.state,
      kind: "select",
      label: text("dossiers.filter.state"),
      options: dossierStates.map((s) => ({
        value: s,
        label: text(statusLabelKey.dossier_state[s]),
      })),
    },
    // The only list where you can filter on the outcome (E7 8, open point 1).
    {
      key: keys.outcome,
      kind: "select",
      label: text("dossiers.filter.outcome"),
      options: dossierOutcomes.map((o) => ({
        value: o,
        label: text(statusLabelKey.dossier_outcome[o]),
      })),
    },
    {
      key: keys.withdrawn,
      kind: "toggle",
      label: text("dossiers.filter.withdrawn"),
    },
  ];

  if (list.isSuccess && list.data === null) notFound();
  const data = list.data ?? null;
  const ids = data ? exportIds(data) : [];
  // No dossier at all, not even a withdrawn one: then there is nothing to filter yet (E7 5).
  const nothingYet =
    data !== null &&
    !params.active &&
    data.total === 0 &&
    data.projects.length === 0;
  const exportAction =
    canExport && data && !nothingYet
      ? {
          label: text("dossiers.export"),
          onClick: () => setExporting(true),
          disabled: ids.length === 0 || ids.length > maxSelection,
          disabledReason:
            ids.length === 0
              ? text("dossiers.export.empty")
              : ids.length > maxSelection
                ? text("dossiers.export.tooMany", { max: maxSelection })
                : undefined,
        }
      : null;

  const body = (
    <Async
      query={list}
      skeleton={
        <div aria-hidden="true" className="flex flex-col gap-3">
          <Skeleton shape="row" />
          <Skeleton shape="row" />
          <Skeleton shape="row" />
        </div>
      }
    >
      {(found) =>
        nothingYet ? (
          <Card>
            <EmptyState
              title={text("dossiers.empty.title")}
              body={text("dossiers.empty.body")}
              action={
                <Button href={href("projects")}>
                  {text("dossiers.empty.action")}
                </Button>
              }
            />
          </Card>
        ) : (
          <div className="flex flex-col gap-4">
            <FilterBar
              searchLabel={text("dossiers.search")}
              search={params.search}
              onSearch={params.setSearch}
              filters={defs}
              values={params.values}
              onChange={params.set}
              onReset={params.reset}
            />
            {found.total === 0 ? (
              // The empty state stands in the card where the list would be (rule 10).
              <Card>
                <FilteredEmpty onReset={params.reset} />
              </Card>
            ) : (
              <>
                <p
                  data-count=""
                  className="m-0 text-[14px] leading-[22px] text-text-secondary tabular-nums"
                >
                  {text("dossiers.count", {
                    count: found.total,
                    locked: found.locked,
                  })}
                </p>
                {/* A quiet head over the four columns (DESIGN 11.3). Below lg (980 pixels) the row is stacked, as on a
                    phone: next to the menu the four columns have too little room, and every row says it itself. */}
                <List
                  stackBelow="lg"
                  columns={[
                    "minmax(9rem,1fr)",
                    "minmax(0,1.4fr)",
                    "minmax(0,1.3fr)",
                    "auto",
                  ]}
                  header={[
                    text("dossiers.col.person"),
                    text("dossiers.col.project"),
                    text("dossiers.col.state"),
                    text("dossiers.col.outcome"),
                  ]}
                >
                  {found.rows.map((row) => (
                    <DossierRow key={row.dossierId} row={row} />
                  ))}
                </List>
              </>
            )}
          </div>
        )
      }
    </Async>
  );

  return (
    <div data-page="dossiers">
      <PageShell
        title={text("dossiers.title")}
        primaryAction={exportAction}
        width="wide"
        notice={
          ended ? (
            <InlineNotice variant="neutral" title={text("dossiers.ended")} />
          ) : undefined
        }
      >
        <div className="flex flex-col gap-4">
          {address.get("export") === "ready" && canExport && (
            <ExportReadyNotice orgId={party.orgId} />
          )}
          {busy && (
            <InlineNotice
              variant="neutral"
              title={text("dossiers.export.busy")}
            />
          )}
          {body}
        </div>
      </PageShell>
      {canExport && (
        <SelectionExport
          open={exporting}
          onClose={() => setExporting(false)}
          dossierIds={ids}
          onBusy={() => setBusy(true)}
        />
      )}
    </div>
  );
}
