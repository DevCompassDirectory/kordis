// E4 Het project (ARCHITECTUUR 3.101): the head with the facts, then three steps as tiles, 1 Opzet, 2 Inhuur and
// 3 Dossiers, each with its question, its state in words and what waits on you there. Beside them the quiet tabs:
// Historie for owner and planner, Chat when it is built (P.14). A project that does not exist, or that you may
// not see, is one answer: I1. The primary action belongs to the step you are on (E4 4). The menu has Exporteer
// alle dossiers for owner and planner (2.16), and Agenda koppelen for whoever manages the jobs of this project.
import { useQueryClient } from "@tanstack/react-query";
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
import { ConfirmDialog, Dropdown, ErrorState, InlineNotice, Modal, Skeleton, StepTabs, useToast } from "~/core/ui";
import { ProjectHeader } from "~/modules/projects/components/ProjectHeader";
import { planningTotals, type PlanningTotals } from "~/modules/projects/planning";
import { filledPlaces, type ProjectStep, type StepFigures, stepFigures } from "~/modules/projects/projectSteps";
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
  // The tiles and the primary action: the same queries as Opzet and Inhuur.
  const location = useLocation();
  const planning = usePlanning(id);
  const roles = useProjectRoles(id ?? "", party.status === "ready" ? party.party.orgId : null);

  if (project.isSuccess && project.data === null) notFound();
  const p = project.data ?? null;
  const totals = planning.data ? planningTotals(planning.data) : null;
  const roleCount = roles.data?.length ?? null;
  const tab = location.pathname.split("/")[3] ?? null;
  const current: ProjectStep | null = tab === "rollen" ? "setup" : tab === "team" ? "team" : tab === "dossiers" ? "dossiers" : null;
  const figures = p ? stepFigures(p.people) : null;
  const mayHire = party.status === "ready" && hasPermission(party.party.role, "booking.create", { isProjectLead: p?.viewer === "project_lead" });
  // The primary action of the step you are on (E4 4). Iemand inplannen and Planning bevestigen act on what you
  // chose in Inhuur, so they stay on the page itself: the selection bar and the overview (ARCHITECTUUR 3.101).
  const primaryAction =
    p && !p.archivedAt && planning.data?.open && roleCount !== null && totals
      ? current === "setup"
        ? roleCount === 0
          ? { label: text("project.action.addRole"), href: href("projectRoleNew", { id: p.id }) }
          : totals.shifts > 0
            ? { label: text("project.steps.next.team"), href: href("projectTeam", { id: p.id }) }
            : null
        : current === "team" && totals.shifts === 0 && roleCount > 0 && mayHire
          ? { label: text("team.hireWithoutShifts"), href: href("projectHire", { id: p.id }) }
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
          p && canHistory ? (
            <PageTabs label={p.name} tabs={[{ key: "history", label: text("project.tab.history"), href: href("projectHistory", { id: p.id }) }]} />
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
              <ProjectHeader project={p} />
              {menu}
            </div>
            {figures && <ProjectTiles projectId={p.id} roles={roleCount} totals={totals} confirmedAt={planning.data?.confirmedAt ?? null} figures={figures} current={current} />}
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

/** The three tiles (E4 3, 7). Each count stands here and only here. */
function ProjectTiles({ projectId, roles, totals, confirmedAt, figures, current }: {
  projectId: string;
  roles: number | null;
  totals: PlanningTotals | null;
  confirmedAt: string | null;
  figures: StepFigures;
  current: ProjectStep | null;
}) {
  const text = useText();
  const waiting = (count: number) => (count > 0 ? { count, label: text("project.steps.waiting", { count }) } : undefined);
  const roleWords = text("project.steps.roles.done", { count: roles ?? 0 });
  const setupState =
    roles === null || !totals
      ? ""
      : roles === 0
        ? text("project.steps.roles.empty")
        : totals.shifts === 0
          ? text("project.steps.project.noShifts", { roles: roleWords })
          : text("project.steps.project.done", {
              roles: roleWords,
              days: text("days.count.days", { count: totals.days }),
              shifts: text("shift.count", { count: totals.shifts }),
            });
  const teamState = !totals
    ? ""
    : totals.shifts > 0
      ? [
          text("project.steps.team.done", { filled: filledPlaces(totals.count), total: totals.slots }),
          confirmedAt ? text("project.steps.confirmed", { date: formatMomentDate(confirmedAt) }) : null,
        ]
          .filter(Boolean)
          .join(". ")
      : figures.hired > 0
        ? text("project.steps.team.hired", { count: figures.hired })
        : text("project.steps.team.nobody");
  const dossierState =
    figures.dossiers.total > 0
      ? text("project.steps.dossiers.done", { complete: figures.dossiers.complete, total: figures.dossiers.total })
      : text("project.steps.dossiers.none");
  return (
    <StepTabs
      label={text("project.steps.label")}
      current={current}
      steps={[
        { key: "setup", number: 1, label: text("project.steps.setup"), question: text("project.steps.setup.question"), state: setupState, href: href("projectRoles", { id: projectId }) },
        { key: "team", number: 2, label: text("project.steps.team"), question: text("project.steps.team.question"), state: teamState, waiting: waiting(figures.teamWaiting), href: href("projectTeam", { id: projectId }) },
        { key: "dossiers", number: 3, label: text("project.steps.dossiers"), question: text("project.steps.dossiers.question"), state: dossierState, waiting: waiting(figures.dossiersWaiting), href: href("projectDossiers", { id: projectId }) },
      ]}
    />
  );
}
