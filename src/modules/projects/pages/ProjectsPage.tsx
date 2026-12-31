// E2 Projecten: the project you work on, found in a few seconds (ARCHITECTUUR 3.62, O.44). Owner and planner see
// all projects of the company, a project lead only his own: the database gives only those. The tabs with their
// counts, search and the two choices on one line as .toolbar in the proef, living in the address, and the Accordion
// list as .plist.
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { useActiveParty } from "~/core/auth/activeParty";
import { hasPermission } from "~/core/auth/permissions";
import { today } from "~/core/i18n/format";
import "~/core/i18n/projects";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { FilteredEmpty } from "~/core/patterns";
import { href } from "~/core/routing/paths";
import { useListParams } from "~/core/routing/useListParams";
import { Accordion, EmptyState, ErrorState, InfoTip, Select, Skeleton, Tabs, tabPanelProps, TextInput } from "~/core/ui";
import { ProjectRow, projectColumns } from "~/modules/projects/components/ProjectRow";
import { fetchProjects, filterProjects, type PeriodFilter, type ProjectTab, tabCounts } from "~/modules/projects/projects";

const paramDefs = [
  { key: "periode", kind: "select" },
  { key: "stand", kind: "select" },
] as const;

const periods: PeriodFilter[] = ["month", "quarter"];
const stands = ["option", "provisional", "firm"] as const;

export default function ProjectsPage() {
  const text = useText();
  const party = useActiveParty();
  const orgId = party.status === "ready" ? party.party.orgId : null;
  const role = party.status === "ready" ? party.party.role : null;
  const projects = useQuery({
    queryKey: ["projects", orgId],
    queryFn: () => fetchProjects(orgId!),
    enabled: orgId !== null,
  });
  const [tab, setTab] = useState<ProjectTab>("current");
  const params = useListParams(paramDefs);
  const day = today();
  const period = periods.find((p) => p === params.values.periode) ?? null;
  const stand = stands.find((s) => s === params.values.stand) ?? null;
  const list = useMemo(
    () => filterProjects(projects.data ?? [], { tab, search: params.search, period, stand }, day),
    [projects.data, tab, params.search, period, stand, day],
  );
  const counts = useMemo(() => tabCounts(projects.data ?? [], day), [projects.data, day]);
  const canCreate = role !== null && hasPermission(role, "project.create", { isProjectLead: true });
  const create = canCreate ? { label: text("projects.create"), href: href("projectNew") } : null;
  const isLead = role === "project_lead";

  const tabs = [
    { key: "current", label: text("projects.tab.current"), count: counts.current },
    { key: "past", label: text("projects.tab.past"), count: counts.past },
    { key: "archive", label: text("projects.tab.archive"), count: counts.archive },
  ];
  const choices = [
    {
      key: "periode",
      label: text("projects.filter.period"),
      options: [{ value: null, label: text("projects.filter.period.all") }, ...periods.map((p) => ({ value: p, label: text(`projects.filter.period.${p}`) }))],
    },
    {
      key: "stand",
      label: text("projects.filter.stand"),
      options: [{ value: null, label: text("projects.filter.stand.all") }, ...stands.map((s) => ({ value: s, label: text(`project.stand.${s}`) }))],
    },
  ];

  return (
    <div data-page="projects">
      <PageShell title={text("projects.title")} primaryAction={create} width="wide">
        {projects.isError ? (
          <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={() => void projects.refetch()} />
        ) : !projects.data ? (
          <div aria-hidden="true" className="flex flex-col gap-3">
            <Skeleton shape="row" />
            <Skeleton shape="row" />
            <Skeleton shape="row" />
          </div>
        ) : projects.data.length === 0 ? (
          <EmptyState title={text("projects.empty.title")} body={text(isLead ? "projects.empty.lead" : "projects.empty.body")} />
        ) : (
          <div className="flex flex-col gap-3.5">
            <div data-toolbar="" className="flex flex-wrap items-center gap-2.5">
              <Tabs variant="segmented" tabs={tabs} active={tab} onChange={(key) => setTab(key as ProjectTab)} />
              <div className="flex-1" />
              <TextInput
                name="search"
                value={params.search}
                onChange={params.setSearch}
                search={{ label: text("projects.search"), placeholder: text("projects.search.placeholder") }}
              />
              {choices.map((choice) => (
                <Select<string | null>
                  key={choice.key}
                  name={choice.key}
                  size="sm"
                  label={choice.label}
                  value={params.values[choice.key] ?? null}
                  onChange={(next) => params.set(choice.key, next)}
                  options={choice.options}
                />
              ))}
            </div>
            <div {...tabPanelProps(tab)} className="flex flex-col gap-4 outline-none">
              {list.length === 0 ? (
                params.active ? (
                  <FilteredEmpty onReset={params.reset} />
                ) : (
                  <EmptyState title={text("projects.empty.title")} />
                )
              ) : (
                <Accordion
                  variant="list"
                  template={projectColumns}
                  titleLabel={text("projects.col.project")}
                  columns={[
                    { label: text("projects.col.period") },
                    { label: text("project.stand"), tip: <InfoTip text={text("projects.col.stand.tip")} /> },
                    { label: text("projects.col.places") },
                    { label: text("projects.col.wait"), tip: <InfoTip text={text("projects.col.wait.tip")} /> },
                  ]}
                >
                  {list.map((project) => (
                    <ProjectRow key={project.id} project={project} today={day} />
                  ))}
                </Accordion>
              )}
            </div>
          </div>
        )}
      </PageShell>
    </div>
  );
}
