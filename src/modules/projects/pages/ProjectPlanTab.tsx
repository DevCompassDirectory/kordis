// E4 Project: everything the project needs before anyone is hired, on one tab (ARCHITECTUUR 3.98). First the
// roles (E4.6), then the days with their shifts (J1), then the documents for everyone (E4.2, P.24). /dagen opens
// this tab at Dagen en shifts.
import { useEffect, useRef } from "react";
import { useLocation } from "react-router";
import { useActiveParty } from "~/core/auth/activeParty";
import { useText } from "~/core/i18n/useText";
import { DetailLayout } from "~/core/patterns";
import { href } from "~/core/routing/paths";
import { Button } from "~/core/ui";
import { ProjectProperties } from "~/modules/projects/components/ProjectProperties";
import { useProjectOutlet } from "~/modules/projects/pages/ProjectPage";
import { usePlanning } from "~/modules/projects/usePlanning";
import { useProjectRoles } from "~/modules/projects/useRoles";
import ProjectDaysTab from "~/modules/projects/pages/ProjectDaysTab";
import ProjectDocumentsTab from "~/modules/projects/pages/ProjectDocumentsTab";
import ProjectRolesTab from "~/modules/projects/pages/ProjectRolesTab";

export const daysAnchor = "dagen";

export default function ProjectPlanTab() {
  const text = useText();
  const location = useLocation();
  const days = useRef<HTMLElement>(null);
  const { project } = useProjectOutlet();
  const party = useActiveParty();
  // The same queries as the two halves: scroll once both stand, so the roles do not push the days away after.
  const roles = useProjectRoles(
    project.id,
    party.status === "ready" ? party.party.orgId : null,
  );
  const planning = usePlanning(project.id);
  const ready = Boolean(roles.data && planning.data);
  useEffect(() => {
    if (ready && location.hash === `#${daysAnchor}`)
      days.current?.scrollIntoView?.({ block: "start" });
  }, [ready, location.hash]);
  const canAdd = project.archivedAt === null && (roles.data?.length ?? 0) > 0;
  // The head of Rollen stands above both columns, so the first role and the properties start at the same
  // height (D.7). Rol toevoegen stands in that head; with no roles yet, the list to pick from is the way in.
  return (
    <div className="flex flex-col gap-4">
      <div className="flex min-h-[34px] flex-wrap items-center justify-between gap-3">
        <h2
          id="project-roles"
          className="m-0 text-[15px] leading-6 font-semibold"
        >
          {text("project.section.roles")}
        </h2>
        {canAdd && (
          <Button
            variant="primary"
            href={href("projectRoleNew", { id: project.id })}
          >
            {text("roles.add")}
          </Button>
        )}
      </div>
      <DetailLayout
        aside={
          <div className="hidden lg:block">
            <ProjectProperties project={project} />
          </div>
        }
      >
        <div data-tab="project" className="flex flex-col gap-8">
          <section
            aria-labelledby="project-roles"
            className="flex flex-col gap-4"
          >
            <ProjectRolesTab addInHead />
          </section>
          <section
            ref={days}
            id={daysAnchor}
            aria-labelledby="project-days"
            className="flex scroll-mt-6 flex-col gap-4"
          >
            <h2
              id="project-days"
              className="m-0 text-[15px] leading-6 font-semibold"
            >
              {text("project.section.days")}
            </h2>
            <ProjectDaysTab />
          </section>
          {/* Documenten for everyone on the project belong to the set-up (P.24): upload once, before anyone comes.
              Who signed stands in Rond maken. */}
          <section id="documenten-opzet" className="scroll-mt-6">
            <ProjectDocumentsTab />
          </section>
        </div>
      </DetailLayout>
    </div>
  );
}
