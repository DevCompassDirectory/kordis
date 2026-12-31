// E4 Opzet: everything the project needs before anyone is asked, on one page (ARCHITECTUUR 3.98, 3.184). On the left the
// roles (E4.6) and the days with their shifts (J1), on the right the project, who leads it and the documents for everyone
// (E4.2). The bar at the bottom says what stands or what misses, and goes on to Uitvragen. /dagen opens this page at
// Dagen en shifts.
import { useEffect, useRef } from "react";
import { useLocation } from "react-router";
import { useActiveParty } from "~/core/auth/activeParty";
import "~/core/i18n/planning";
import "~/core/i18n/projects";
import { useText } from "~/core/i18n/useText";
import { DetailLayout } from "~/core/patterns";
import { href } from "~/core/routing/paths";
import { ProjectDocumentsCard } from "~/modules/projects/components/documents/ProjectDocumentsCard";
import { ProjectFactsCard } from "~/modules/projects/components/ProjectFactsCard";
import { ProjectLeadCard } from "~/modules/projects/components/ProjectLeadCard";
import ProjectDaysTab from "~/modules/projects/pages/ProjectDaysTab";
import { useProjectOutlet } from "~/modules/projects/pages/ProjectPage";
import ProjectRolesTab from "~/modules/projects/pages/ProjectRolesTab";
import { planningTotals } from "~/modules/projects/planning";
import { questionsOpen } from "~/modules/projects/roles";
import { usePlanning } from "~/modules/projects/usePlanning";
import { useProjectRoles } from "~/modules/projects/useRoles";

export const daysAnchor = "dagen";

export default function ProjectPlanTab() {
  const text = useText();
  const location = useLocation();
  const days = useRef<HTMLDivElement>(null);
  const { project, setBar } = useProjectOutlet();
  const party = useActiveParty();
  // The same queries as the two cards: scroll once both stand, so the roles do not push the days away after.
  const roles = useProjectRoles(project.id, party.status === "ready" ? party.party.orgId : null);
  const planning = usePlanning(project.id);
  const ready = Boolean(roles.data && planning.data);
  useEffect(() => {
    if (ready && location.hash === `#${daysAnchor}`) days.current?.scrollIntoView?.({ block: "start" });
  }, [ready, location.hash]);

  // What stands, or what misses first. The effect holds on to the words: text() is a new function on every render.
  const list = roles.data ?? [];
  const totals = planning.data ? planningTotals(planning.data) : null;
  const shown = ready && planning.data!.open && !project.archivedAt;
  const stands = list.length > 0 && (totals?.shifts ?? 0) > 0;
  const asking = list.filter((role) => questionsOpen(role) > 0);
  const questions = asking.reduce((n, role) => n + questionsOpen(role), 0);
  const strong = text(list.length === 0 ? "project.setup.noRoles" : stands ? "project.setup.ready" : "project.setup.noShifts");
  const muted = !stands
    ? text(list.length === 0 ? "project.setup.noRoles.next" : "project.setup.noShifts.next")
    : [
        text("project.setup.counts", {
          roles: text("project.steps.roles.done", { count: list.length }),
          shifts: text("shift.count", { count: totals!.shifts }),
          slots: text("days.count.slots", { count: totals!.slots }),
        }),
        asking.length === 1
          ? text("project.setup.questions", { count: questions, role: asking[0]!.name })
          : asking.length > 1
            ? text("project.setup.questions.roles", { count: questions })
            : null,
      ]
        .filter(Boolean)
        .join(" · ");
  const next = text("project.steps.next.ask");
  useEffect(() => {
    if (!shown) return;
    setBar?.({ summary: { strong, muted }, primary: stands ? { label: next, href: href("projectAsk", { id: project.id }) } : { label: next, disabled: true } });
    return () => setBar?.(null);
  }, [shown, stands, strong, muted, next, project.id, setBar]);

  return (
    <DetailLayout
      wide
      aside={
        <div className="flex flex-col gap-5">
          <ProjectFactsCard project={project} plan={planning.data} />
          <ProjectLeadCard project={project} />
          <ProjectDocumentsCard project={project} />
        </div>
      }
    >
      <div data-tab="project" className="flex flex-col gap-5">
        <ProjectRolesTab />
        <div ref={days} id={daysAnchor} className="scroll-mt-20">
          <ProjectDaysTab />
        </div>
      </div>
    </DetailLayout>
  );
}
