// Komende projecten (O.48, E11 deel 9.1): the projects that have not ended where this role of the company stands,
// with the period, the place, the places and shifts in this role, and the stand. A click opens the project.
import { Link } from "react-router";
import "~/core/i18n/roles";
import { useText } from "~/core/i18n/useText";
import { ProjectStand } from "~/core/patterns";
import { href } from "~/core/routing/paths";
import { Card, cx, focusRing } from "~/core/ui";
import { useProjectPeriod } from "~/modules/projects/components/projectFacts";
import type { RoleProject } from "~/modules/projects/roles";

export function RoleProjects({ projects, empty }: { projects: RoleProject[]; empty: string }) {
  const text = useText();
  const period = useProjectPeriod();
  return (
    <Card title={text("role.projects")} flush>
      {projects.length === 0 ? (
        <p className="m-0 px-4 py-3.5 text-[13px] leading-5 text-text-secondary sm:px-5 sm:py-4">{empty}</p>
      ) : (
        <ul data-role-projects="" className="m-0 list-none p-0">
          {projects.map((p) => (
            <li key={p.projectId} className="border-t border-border-subtle first:border-t-0">
              <Link
                to={href("project", { id: p.projectId })}
                className={cx("flex items-start justify-between gap-3 px-4 py-3 text-text-primary sm:px-5 no-underline hover:bg-surface-sunken", focusRing)}
              >
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className="truncate text-[14px] leading-5 font-medium">{p.name}</span>
                  <span className="text-[13px] leading-5 text-text-secondary">
                    {[period(p), [p.locationName, p.city].filter(Boolean).join(", ")].filter(Boolean).join(" · ")}
                  </span>
                  {p.shifts > 0 && (
                    <span className="text-[13px] leading-5 text-text-secondary">
                      {text("role.projects.line", {
                        places: text("role.projects.places", { count: p.places }),
                        shifts: text("role.projects.shifts", { count: p.shifts }),
                      })}
                    </span>
                  )}
                </span>
                <ProjectStand clientConfirmedAt={p.clientConfirmedAt} planningConfirmedAt={p.planningConfirmedAt} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
