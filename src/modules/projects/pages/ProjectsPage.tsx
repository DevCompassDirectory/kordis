// E2 Projecten: the project you work on, found in a few seconds (ARCHITECTUUR 3.62). Owner and planner see
// all projects of the company, a project lead only his own: the database gives only those.
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { useActiveParty } from "~/core/auth/activeParty";
import { hasPermission } from "~/core/auth/permissions";
import { formatMonth, today } from "~/core/i18n/format";
import "~/core/i18n/projects";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { href } from "~/core/routing/paths";
import {
  Accordion,
  Button,
  EmptyState,
  ErrorState,
  Field,
  Select,
  Skeleton,
  Tabs,
  TextInput,
  tabPanelProps,
} from "~/core/ui";
import { ProjectRow } from "~/modules/projects/components/ProjectRow";
import {
  fetchProjects,
  filterProjects,
  type ProjectTab,
  projectMonths,
  projectTab,
} from "~/modules/projects/projects";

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
  const [search, setSearch] = useState("");
  const [month, setMonth] = useState<string | null>(null);
  const day = today();
  const inTab = useMemo(
    () => (projects.data ?? []).filter((p) => projectTab(p, day) === tab),
    [projects.data, tab, day],
  );
  const months = useMemo(() => projectMonths(inTab), [inTab]);
  const list = useMemo(
    () => filterProjects(projects.data ?? [], { tab, search, month }, day),
    [projects.data, tab, search, month, day],
  );
  const canCreate =
    role !== null &&
    hasPermission(role, "project.create", { isProjectLead: true });
  const create = canCreate
    ? { label: text("projects.create"), href: href("projectNew") }
    : null;
  const isLead = role === "project_lead";
  const filtered = search.trim() !== "" || month !== null;

  const tabs = [
    { key: "current", label: text("projects.tab.current") },
    { key: "past", label: text("projects.tab.past") },
    { key: "archive", label: text("projects.tab.archive") },
  ];

  return (
    <div data-page="projects">
      <PageShell
        title={text("projects.title")}
        primaryAction={create}
        width="wide"
      >
        {projects.isError ? (
          <ErrorState
            title={text("common.state.failed.title")}
            body={text("common.state.failed.body")}
            onRetry={() => void projects.refetch()}
          />
        ) : !projects.data ? (
          <div aria-hidden="true" className="flex flex-col gap-3">
            <Skeleton shape="row" />
            <Skeleton shape="row" />
            <Skeleton shape="row" />
          </div>
        ) : projects.data.length === 0 ? (
          <EmptyState
            title={text("projects.empty.title")}
            body={text(isLead ? "projects.empty.lead" : "projects.empty.body")}
          />
        ) : (
          <div className="flex flex-col gap-4">
            <Tabs
              tabs={tabs}
              active={tab}
              onChange={(key) => {
                setTab(key as ProjectTab);
                setMonth(null);
              }}
            />
            <div
              {...tabPanelProps(tab)}
              className="flex flex-col gap-4 outline-none"
            >
              <div className="flex flex-wrap items-end gap-2 [&>*]:w-full sm:[&>*]:w-[240px]">
                <Field label={text("projects.search")}>
                  <TextInput
                    name="search"
                    autoComplete="off"
                    value={search}
                    onChange={setSearch}
                  />
                </Field>
                {months.length > 0 && (
                  <Field label={text("projects.period")}>
                    <Select
                      name="month"
                      value={month}
                      onChange={(value) => setMonth(value)}
                      options={[
                        {
                          value: null as string | null,
                          label: text("projects.period.all"),
                        },
                        ...months.map((m) => ({
                          value: m as string | null,
                          label: formatMonth(m),
                        })),
                      ]}
                    />
                  </Field>
                )}
              </div>
              {list.length === 0 ? (
                filtered ? (
                  <EmptyState
                    title={text("common.state.filtered.title")}
                    action={
                      <Button
                        onClick={() => {
                          setSearch("");
                          setMonth(null);
                        }}
                      >
                        {text("common.state.filtered.reset")}
                      </Button>
                    }
                  />
                ) : (
                  <EmptyState title={text("projects.empty.title")} />
                )
              ) : (
                <Accordion>
                  {list.map((project) => (
                    <ProjectRow key={project.id} project={project} />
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
