// E4 Project: everything the project needs before anyone is hired, on one tab (ARCHITECTUUR 3.98). First the
// roles (E4.6), then the days with their shifts (J1). /dagen opens this tab at Dagen en shifts.
import { useEffect, useRef } from "react";
import { useLocation } from "react-router";
import { useActiveParty } from "~/core/auth/activeParty";
import { useText } from "~/core/i18n/useText";
import { useProjectOutlet } from "~/modules/projects/pages/ProjectPage";
import { usePlanning } from "~/modules/projects/usePlanning";
import { useProjectRoles } from "~/modules/projects/useRoles";
import ProjectDaysTab from "~/modules/projects/pages/ProjectDaysTab";
import ProjectRolesTab from "~/modules/projects/pages/ProjectRolesTab";

export const daysAnchor = "dagen";

export default function ProjectPlanTab() {
  const text = useText();
  const location = useLocation();
  const days = useRef<HTMLElement>(null);
  const { project } = useProjectOutlet();
  const party = useActiveParty();
  // The same queries as the two halves: scroll once both stand, so the roles do not push the days away after.
  const roles = useProjectRoles(project.id, party.status === "ready" ? party.party.orgId : null);
  const planning = usePlanning(project.id);
  const ready = Boolean(roles.data && planning.data);
  useEffect(() => {
    if (ready && location.hash === `#${daysAnchor}`) days.current?.scrollIntoView?.({ block: "start" });
  }, [ready, location.hash]);
  return (
    <div data-tab="project" className="flex flex-col gap-10">
      <section aria-labelledby="project-roles" className="flex flex-col gap-4">
        <h2 id="project-roles" className="m-0 text-[17px] leading-[26px] font-semibold">
          {text("project.section.roles")}
        </h2>
        <ProjectRolesTab />
      </section>
      <section ref={days} id={daysAnchor} aria-labelledby="project-days" className="flex scroll-mt-6 flex-col gap-4">
        <h2 id="project-days" className="m-0 text-[17px] leading-[26px] font-semibold">
          {text("project.section.days")}
        </h2>
        <ProjectDaysTab />
      </section>
    </div>
  );
}
