// E4 Het project: the head and the tabs, each tab its own address (ARCHITECTUUR 3.62). A project that does
// not exist, or that you may not see, is one answer: I1. The tabs Mensen, Rollen, Documenten and, when a
// role works abroad, Buitenland; when someone brings people along, Keten (2.15). Historie comes with its step.
// With Planning (P.7, E4 10): the tabs follow the work. Project holds the roles and the days with their shifts
// (ARCHITECTUUR 3.98), then Inhuur (J2, P.9), then Mensen. Under the head the step bar, in the head the count
// of the places and the projectleider op locatie, and as primary action the next step that is not done.
// The menu has Exporteer alle dossiers for owner and planner (2.16), and Agenda koppelen for whoever manages the
// jobs of this project (3.4): his own address for this project, in a window.
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Outlet, useLocation, useNavigate, useOutletContext, useParams } from "react-router";
import { formatMomentDate } from "~/core/i18n/format";
import "~/core/i18n/projects";
import { useActiveParty } from "~/core/auth/activeParty";
import { hasPermission } from "~/core/auth/permissions";
import { useText } from "~/core/i18n/useText";
import { PageShell, PageTabs } from "~/core/layout";
import { notFound } from "~/core/routing/notFound";
import { href } from "~/core/routing/paths";
import "~/core/i18n/calendar";
import { ConfirmDialog, Dropdown, ErrorState, InlineNotice, Modal, Skeleton, useToast } from "~/core/ui";
import { fetchProjectAbroad } from "~/modules/projects/abroad";
import { fetchProjectChain, hasChain } from "~/modules/projects/chain";
import { ProjectHeader } from "~/modules/projects/components/ProjectHeader";
import { ProjectSteps } from "~/modules/projects/components/ProjectSteps";
import { planningTotals } from "~/modules/projects/planning";
import { usePlanning } from "~/modules/projects/usePlanning";
import { useProjectRoles } from "~/modules/projects/useRoles";
import { exportProject, type Project, setArchived } from "~/modules/projects/projects";
import { projectKey, useProject } from "~/modules/projects/useProject";
import { CalendarFeedBlock, HowToAdd, useCalendarFeedStatus } from "~/modules/settings";

export function useProjectOutlet() {
  return useOutletContext<{ project: Project }>();
}

export default function ProjectPage() {
  const text = useText();
  const toast = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { id } = useParams();
  const project = useProject(id);
  const [archiving, setArchiving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [calendar, setCalendar] = useState(false);
  const party = useActiveParty();
  const canExport = party.status === "ready" && hasPermission(party.party.role, "dossier.export");
  // Historie only for owner and planner (E4.4); a project lead has no tab.
  const canHistory = party.status === "ready" && hasPermission(party.party.role, "project.history");
  // Agenda koppelen only when the database says the address is his to make: a lead only on his own project.
  const mayLink = party.status === "ready" && hasPermission(party.party.role, "project.create");
  const calendarStatus = useCalendarFeedStatus(id ?? null, mayLink && Boolean(id));
  const canCalendar = mayLink && Boolean(calendarStatus.data);
  // Buitenland only when a role works outside the Netherlands (E4.3 1). The same query as the tab.
  const abroad = useQuery({ queryKey: ["projectAbroad", id], queryFn: () => fetchProjectAbroad(id!), enabled: Boolean(id) });
  // Keten only when someone on the project brings people along (E4.5 5). The same query as the tab.
  const chain = useQuery({ queryKey: ["projectChain", id], queryFn: () => fetchProjectChain(id!), enabled: Boolean(id) });
  // The step bar, the count of the places and the primary action: the same queries as Rollen and Dagen.
  const location = useLocation();
  const planning = usePlanning(id);
  const roles = useProjectRoles(id ?? "", party.status === "ready" ? party.party.orgId : null);

  if (project.isSuccess && project.data === null) notFound();
  const p = project.data ?? null;
  const totals = planning.data ? planningTotals(planning.data) : null;
  const roleCount = roles.data?.length ?? null;
  const tab = location.pathname.split("/")[3] ?? null;
  const current = tab === "rollen" || tab === "dagen" ? "project" : tab === "team" ? "team" : null;
  // The next step that is not done (E4 10), when it is not on the tab you are on: roles, then days, then
  // Iemand inplannen in Inhuur while a place is open.
  const primaryAction =
    p && !p.archivedAt && planning.data?.open && roleCount !== null && totals && current !== "project"
      ? roleCount === 0
        ? { label: text("project.action.roles"), href: href("projectRoles", { id: p.id }) }
        : totals.shifts === 0
          ? { label: text("project.action.days"), href: href("projectDays", { id: p.id }) }
          : totals.count.open > 0 && current !== "team"
            ? { label: text("project.action.plan"), href: href("projectTeam", { id: p.id }) }
            : null
      : null;

  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: projectKey(id) });
    await queryClient.invalidateQueries({ queryKey: ["projects"] });
  };

  const unarchive = async () => {
    if (!p) return;
    const outcome = await setArchived(p.id, false);
    if (outcome === "ok") {
      toast.confirm(text("project.unarchive.done"));
      await refresh();
    }
  };

  const menu = p ? (
    <Dropdown
      align="end"
      trigger={text("common.more")}
      items={
        p.archivedAt
          ? [
              { label: text("project.menu.unarchive"), onSelect: () => void unarchive() },
              ...(canExport ? [{ label: text("project.menu.export"), onSelect: () => setExporting(true) }] : []),
            ]
          : [
              { label: text("project.menu.edit"), onSelect: () => void navigate(href("projectEdit", { id: p.id })) },
              ...(canExport ? [{ label: text("project.menu.export"), onSelect: () => setExporting(true) }] : []),
              ...(canCalendar ? [{ label: text("calendar.title"), onSelect: () => setCalendar(true) }] : []),
              {
                label: text("project.menu.archive"),
                onSelect: () => setArchiving(true),
              },
            ]
      }
    />
  ) : null;

  return (
    <div data-page="project">
      <PageShell
        title={p?.name ?? null}
        primaryAction={primaryAction}
        width="wide"
        notice={p?.archivedAt ? <InlineNotice variant="neutral" title={text("project.archived.notice", { date: formatMomentDate(p.archivedAt) })} /> : undefined}
        tabs={
          p ? (
            <PageTabs
              label={p.name}
              tabs={[
                { key: "project", label: text("project.tab.project"), href: href("projectRoles", { id: p.id }) },
                { key: "team", label: text("project.tab.team"), href: href("projectTeam", { id: p.id }) },
                { key: "people", label: text("project.tab.people"), href: href("projectPeople", { id: p.id }) },
                { key: "documents", label: text("project.tab.documents"), href: href("projectDocuments", { id: p.id }) },
                ...(abroad.data?.active ? [{ key: "abroad", label: text("project.tab.abroad"), href: href("projectAbroad", { id: p.id }) }] : []),
                ...(hasChain(chain.data) ? [{ key: "chain", label: text("project.tab.chain"), href: href("projectChain", { id: p.id }) }] : []),
                ...(canHistory ? [{ key: "history", label: text("project.tab.history"), href: href("projectHistory", { id: p.id }) }] : []),
              ]}
            />
          ) : undefined
        }
      >
        {project.isError ? (
          <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={() => void project.refetch()} />
        ) : !p ? (
          <div aria-hidden="true" className="flex flex-col gap-3">
            <Skeleton shape="text" />
            <Skeleton shape="card" />
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <ProjectHeader project={p} slots={totals && totals.slots > 0 ? totals : null} />
              {menu}
            </div>
            {totals && roleCount !== null && !p.archivedAt && (
              <ProjectSteps projectId={p.id} roles={roleCount} totals={totals} confirmedAt={planning.data?.confirmedAt ?? null} current={current} />
            )}
            <Outlet context={{ project: p }} />
          </div>
        )}
      </PageShell>
      {p && canCalendar && (
        <Modal open={calendar} onClose={() => setCalendar(false)} title={text("calendar.project.title")}>
          <div className="flex flex-col gap-5">
            <p className="m-0 text-[14px] leading-[22px] text-text-secondary">{text("calendar.project.lead")}</p>
            <CalendarFeedBlock projectId={p.id} />
            <HowToAdd />
            <p className="m-0 text-[13px] leading-5 text-text-muted">{text("calendar.delay")}</p>
          </div>
        </Modal>
      )}
      {p && (
        <ConfirmDialog
          open={exporting}
          onClose={() => setExporting(false)}
          title={text("project.menu.export")}
          body={<p className="m-0">{text("project.export.note")}</p>}
          confirmVerb={text("project.menu.export")}
          onConfirm={async () => {
            const result = await exportProject(p.id);
            if (!result.ok && result.error.reason === "empty") return toast.problem(text("project.export.empty"));
            if (!result.ok && result.error.reason === "too_large") return toast.problem(text("project.export.error.tooLarge"));
            if (!result.ok && result.error.code === "rate_limited") return toast.problem(text("common.error.tooMany", { minutes: result.error.minutes ?? 60 }));
            if (!result.ok) throw new Error(result.error.code);
            window.location.assign(result.data.url);
            toast.confirm(text("project.export.done"));
          }}
        />
      )}
      {p && (
        <ConfirmDialog
          open={archiving}
          onClose={() => setArchiving(false)}
          title={text("project.archive.title")}
          body={<p className="m-0">{text("project.archive.body")}</p>}
          confirmVerb={text("project.menu.archive")}
          onConfirm={async () => {
            const outcome = await setArchived(p.id, true);
            // A job runs or waits for an answer: the dialog closes and says why (E4 4).
            if (outcome === "busy") return toast.problem(text("project.archive.blocked"));
            if (outcome !== "ok") throw new Error(outcome);
            toast.confirm(text("project.archive.done"));
            await refresh();
          }}
        />
      )}
    </div>
  );
}
