// E4 Het project (ARCHITECTUUR 3.101, 3.134): the head with the facts, then four steps, 1 Opzet, 2 Uitvragen,
// 3 Inplannen and 4 Dossiers, each with what waits on you there. Beside them the quiet tabs:
// Chat for whoever opens the project (owner, planner, project lead; P.14), Historie for owner and planner. On a phone
// they stand under the steps as links (E4 8). A project that does not exist, or that you may
// not see, is one answer: I1. The primary action belongs to the step you are on (E4 4). The menu has Exporteer
// alle dossiers for owner and planner (2.16), and Agenda koppelen for whoever manages the jobs of this project.
// Persoon inhuren gives its buttons to the page on a phone, so they stand in the bar at the bottom (rule 3).
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Outlet, useLocation, useNavigate, useOutletContext, useParams } from "react-router";
import { formatMomentDate } from "~/core/i18n/format";
import "~/core/i18n/projects";
import { useActiveParty } from "~/core/auth/activeParty";
import { hasPermission } from "~/core/auth/permissions";
import { useText } from "~/core/i18n/useText";
import { type PageAction, type PageBar, PageShell, PageTabs } from "~/core/layout";
import { notFound } from "~/core/routing/notFound";
import { ProjectStand } from "~/core/patterns";
import { href } from "~/core/routing/paths";
import "~/core/i18n/ask";
import "~/core/i18n/calendar";
import { Button, ConfirmDialog, Dropdown, ErrorState, InlineNotice, initials, Modal, Skeleton, useToast } from "~/core/ui";
import { asksKey, closeAsk, fetchProjectAsks } from "~/modules/asks";
import { useProjectFacts } from "~/modules/projects/components/projectFacts";
import { planningTotals } from "~/modules/projects/planning";
import { type ProjectStep, stepFigures } from "~/modules/projects/projectSteps";
import { usePlanning } from "~/modules/projects/usePlanning";
import { useProjectRoles } from "~/modules/projects/useRoles";
import { exportProject, type Project, fetchDeleteEnabled, setArchived } from "~/modules/projects/projects";
import { DeleteProjectDialog } from "~/modules/projects/components/DeleteProjectDialog";
import { DuplicateProjectDialog } from "~/modules/projects/components/DuplicateProjectDialog";
import { projectKey, useProject } from "~/modules/projects/useProject";
import { CalendarFeedBlock, HowToAdd, useCalendarFeedStatus } from "~/modules/settings";
import { useProjectChatUnread } from "~/modules/messages";

/** The handlings a tab hands to the bar at the bottom on a phone, and only there: Persoon inhuren (rule 3, E6 3). */
export interface PhoneActions {
  primary: PageAction;
  secondary?: PageAction;
}

export function useProjectOutlet() {
  return useOutletContext<{
    project: Project;
    /** Puts the handlings of the tab in the bar at the bottom, or takes them away with null. */
    setPhoneActions?: (actions: PhoneActions | null) => void;
    /** Puts the next step of the tab in the bar at the bottom, on every width (Uitvragen, O.49a). */
    setBar?: (bar: PageBar | null) => void;
  }>();
}

export default function ProjectPage() {
  const text = useText();
  const toast = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { id } = useParams();
  const project = useProject(id);
  const [archiving, setArchiving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [duplicating, setDuplicating] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [calendar, setCalendar] = useState(false);
  const [bar, setBar] = useState<PageBar | null>(null);
  const [closing, setClosing] = useState(false);
  const [phoneActions, setPhoneActions] = useState<PhoneActions | null>(null);
  const party = useActiveParty();
  const canExport = party.status === "ready" && hasPermission(party.party.role, "dossier.export");
  const assigns = party.status === "ready" && (party.party.role === "owner" || party.party.role === "planner");
  // Historie only for owner and planner (E4.4); a project lead has no tab.
  const canHistory = party.status === "ready" && hasPermission(party.party.role, "project.history");
  // Project verwijderen: owner and planner, while the setting is on (ARCHITECTUUR 3.141).
  const deleteOn = useQuery({ queryKey: ["projectDeleteEnabled"], queryFn: fetchDeleteEnabled, enabled: canHistory, staleTime: 60_000 });
  const canDelete = canHistory && deleteOn.data === true;
  // Agenda koppelen only when the database says the address is his to make: a lead only on his own project.
  const mayLink = party.status === "ready" && hasPermission(party.party.role, "project.create");
  const chatUnread = useProjectChatUnread(party.status === "ready" ? party.party.orgId : null, id ?? null);
  const calendarStatus = useCalendarFeedStatus(id ?? null, mayLink && Boolean(id));
  const canCalendar = mayLink && Boolean(calendarStatus.data);
  // The tiles and the primary action: the same queries as Opzet and Inhuur.
  const location = useLocation();
  const planning = usePlanning(id);
  // What came back in Uitvragen: the same queries as that step, so its tab counts what waits there.
  const roles = useProjectRoles(id ?? "", party.status === "ready" ? party.party.orgId : null);

  if (project.isSuccess && project.data === null) notFound();
  const p = project.data ?? null;
  const projectFacts = useProjectFacts()(p);
  const totals = planning.data ? planningTotals(planning.data) : null;
  const roleCount = roles.data?.length ?? null;
  const tab = location.pathname.split("/")[3] ?? null;
  // Uitvraag sluiten stands in Meer, on the step Uitvragen (O.49a). There is one inquiry per project.
  const asks = useQuery({ queryKey: asksKey(id ?? ""), queryFn: () => fetchProjectAsks(id ?? ""), enabled: Boolean(id) && tab === "uitvragen" });
  const openAsk = tab === "uitvragen" && planning.data?.open ? (asks.data ?? []).find((a) => a.state === "sent" && a.canAct && !a.empty) : undefined;
  // The four steps are the first tabs, Chat and Historie after a thin line (D.7, E4 2 and 3). As in the proef,
  // Inplannen counts the open places and Dossiers what waits on you (O.46); an archived project counts nothing.
  const openPlaces = p && !p.archivedAt && totals ? totals.count.open : 0;
  const waiting = p && !p.archivedAt ? stepFigures(p.people).dossiersWaiting : 0;
  const stepTabs = p
    ? [
        {
          key: "setup",
          label: text("project.steps.setup"),
          href: href("projectRoles", { id: p.id }),
        },
        {
          key: "ask",
          label: text("project.steps.ask"),
          href: href("projectAsk", { id: p.id }),
        },
        {
          key: "team",
          label: text("project.steps.team"),
          href: href("projectTeam", { id: p.id }),
          count: openPlaces,
          countLabel: text("project.tab.count.open", { count: openPlaces }),
        },
        {
          key: "dossiers",
          label: text("project.steps.dossiers"),
          href: href("projectDossiers", { id: p.id }),
          count: waiting,
          countLabel: text("project.tab.count.waiting", { count: waiting }),
        },
      ]
    : [];
  const quietTabs = p
    ? [
        {
          key: "chat",
          separated: true,
          label: text("project.tab.chat"),
          href: href("projectChat", { id: p.id }),
          count: chatUnread,
          countLabel: text("project.tab.count.unread", { count: chatUnread }),
        },
        ...(canHistory
          ? [
              {
                key: "history",
                label: text("project.tab.history"),
                href: href("projectHistory", { id: p.id }),
              },
            ]
          : []),
      ]
    : [];
  // Persoon inhuren is part of Inplannen: that step stays marked, so you see where you are and how to get back.
  const current: ProjectStep | null =
    tab === "rollen" ? "setup" : tab === "uitvragen" ? "ask" : tab === "team" || tab === "inhuren" ? "team" : tab === "dossiers" ? "dossiers" : null;
  const mayHire =
    party.status === "ready" &&
    hasPermission(party.party.role, "booking.create", {
      isProjectLead: p?.viewer === "project_lead",
    });
  // The primary action of the step you are on (E4 4). Iemand inplannen and Planning bevestigen act on what you
  // chose in Inhuur, so they stay on the page itself: the selection bar and the overview (ARCHITECTUUR 3.101).
  const primaryAction =
    p && !p.archivedAt && planning.data?.open && roleCount !== null && totals
      ? tab === "team" && totals.shifts === 0 && roleCount > 0 && mayHire
        ? {
            label: text("team.hireWithoutShifts"),
            href: href("projectHire", { id: p.id }),
          }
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
      size="sm"
      trigger={text("common.more")}
      items={
        p.archivedAt
          ? [
              {
                label: text("project.menu.unarchive"),
                onSelect: () => void unarchive(),
              },
              {
                label: text("project.menu.duplicate"),
                onSelect: () => setDuplicating(true),
              },
              ...(canExport
                ? [
                    {
                      label: text("project.menu.export"),
                      onSelect: () => setExporting(true),
                    },
                  ]
                : []),
              ...(canDelete
                ? [
                    {
                      label: text("project.menu.delete"),
                      onSelect: () => setDeleting(true),
                      danger: true,
                      divider: true,
                    },
                  ]
                : []),
            ]
          : [
              {
                label: text("project.menu.edit"),
                onSelect: () => void navigate(href("projectEdit", { id: p.id })),
              },
              {
                label: text("project.menu.duplicate"),
                onSelect: () => setDuplicating(true),
              },
              ...(canExport
                ? [
                    {
                      label: text("project.menu.export"),
                      onSelect: () => setExporting(true),
                    },
                  ]
                : []),
              ...(canCalendar
                ? [
                    {
                      label: text("calendar.title"),
                      onSelect: () => setCalendar(true),
                    },
                  ]
                : []),
              ...(openAsk ? [{ label: text("ask.close"), onSelect: () => setClosing(true) }] : []),
              {
                label: text("project.menu.archive"),
                onSelect: () => setArchiving(true),
                divider: true,
              },
              ...(canDelete
                ? [
                    {
                      label: text("project.menu.delete"),
                      onSelect: () => setDeleting(true),
                      danger: true,
                    },
                  ]
                : []),
            ]
      }
    />
  ) : null;

  return (
    <div data-page="project">
      <PageShell
        title={p?.name ?? null}
        mark={
          p ? (
            <span aria-hidden="true" className="grid size-[34px] place-items-center rounded-[9px] bg-interactive text-[12px] font-bold text-on-interactive">
              {initials(p.name)}
            </span>
          ) : undefined
        }
        titleAside={
          p ? (
            <span className="flex items-center gap-3">
              {!p.archivedAt && <ProjectStand {...p} tip />}
              {menu}
            </span>
          ) : undefined
        }
        crumb={p ? [{ label: text("projects.title"), href: href("projects") }, { label: p.name }] : undefined}
        subtitle={p ? projectFacts : undefined}
        // Persoon inhuren shows its buttons in its summary from 640 pixels, and on a phone in the bar (rule 3).
        bar={tab === "inhuren" && phoneActions ? { ...phoneActions, phoneOnly: true } : (bar ?? undefined)}
        primaryAction={tab === "inhuren" ? null : primaryAction}
        width="wide"
        notice={
          p?.archivedAt ? (
            <InlineNotice
              variant="neutral"
              title={text("project.archived.notice", {
                date: formatMomentDate(p.archivedAt),
              })}
            />
          ) : undefined
        }
        tabs={
          p ? (
            <PageTabs
              label={text("project.steps.label")}
              tabs={[...stepTabs, ...quietTabs]}
              current={current ?? (tab === "chat" || tab === "historie" ? (tab === "chat" ? "chat" : "history") : undefined)}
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
            <Outlet context={{ project: p, setPhoneActions, setBar }} />
          </div>
        )}
      </PageShell>
      {p && canCalendar && (
        <Modal
          open={calendar}
          onClose={() => setCalendar(false)}
          title={text("calendar.project.title")}
          footer={
            <Button variant="secondary" onClick={() => setCalendar(false)}>
              {text("common.close")}
            </Button>
          }
        >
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
            if (!result.ok && result.error.code === "rate_limited")
              return toast.problem(
                text("common.error.tooMany", {
                  minutes: result.error.minutes ?? 60,
                }),
              );
            if (!result.ok) throw new Error(result.error.code);
            window.location.assign(result.data.url);
            toast.confirm(text("project.export.done"));
          }}
        />
      )}
      {p && duplicating && <DuplicateProjectDialog open onClose={() => setDuplicating(false)} project={p} assigns={assigns} />}
      {p && canDelete && (
        <DeleteProjectDialog
          open={deleting}
          onClose={() => setDeleting(false)}
          project={{ id: p.id, name: p.name }}
          onArchive={
            p.archivedAt
              ? undefined
              : async () => {
                  const outcome = await setArchived(p.id, true);
                  // A job runs or waits for an answer: the window stays and the toast says why (E4 4).
                  if (outcome === "busy") {
                    toast.problem(text("project.archive.blocked"));
                    return false;
                  }
                  if (outcome !== "ok") throw new Error(outcome);
                  toast.confirm(text("project.archive.done"));
                  await refresh();
                  return true;
                }
          }
          onDeleted={() => {
            setDeleting(false);
            toast.confirm(text("project.delete.done", { name: p.name }));
            void queryClient.invalidateQueries({ queryKey: ["projects"] });
            void navigate(href("projects"));
          }}
        />
      )}
      {p && openAsk && (
        <ConfirmDialog
          open={closing}
          onClose={() => setClosing(false)}
          title={text("ask.close.title")}
          body={<p className="m-0">{text("ask.close.body")}</p>}
          confirmVerb={text("ask.close.confirm")}
          onConfirm={async () => {
            const result = await closeAsk(openAsk.id);
            if (!result.ok) throw new Error(result.error.reason ?? result.error.code);
            toast.confirm(text("ask.close.done"));
            await queryClient.invalidateQueries({ queryKey: asksKey(p.id) });
            await refresh();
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
