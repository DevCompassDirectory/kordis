// The steps of the work on a project (E4 10): 1 Rollen, 2 Dagen, 3 Team, each with whether it is done, in words.
// Until the planning is confirmed. Then one line with a link to Team. Team comes with P.9: until then its step
// is text without a link (ARCHITECTUUR 3.94).
import { Link } from "react-router";
import { formatMomentDate } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { cx } from "~/core/ui";
import type { PlanningTotals } from "~/modules/projects/planning";

export interface ProjectStepsProps {
  projectId: string;
  roles: number;
  totals: PlanningTotals;
  confirmedAt: string | null;
  current: "roles" | "days" | "team" | null;
}

export function ProjectSteps({ projectId, roles, totals, confirmedAt, current }: ProjectStepsProps) {
  const text = useText();
  if (confirmedAt) {
    return <p className="m-0 text-[14px] leading-5 text-text-secondary">{text("project.steps.confirmed", { date: formatMomentDate(confirmedAt) })}</p>;
  }
  const days = text("days.count.days", { count: totals.days });
  const shifts = text("shift.count", { count: totals.shifts });
  const steps = [
    {
      key: "roles" as const,
      label: text("project.steps.roles"),
      state: roles > 0 ? text("project.steps.roles.done", { count: roles }) : text("project.steps.roles.empty"),
      to: href("projectRoles", { id: projectId }),
    },
    {
      key: "days" as const,
      label: text("project.steps.days"),
      state: totals.shifts > 0 ? text("project.steps.days.done", { days, shifts }) : text("project.steps.days.empty"),
      to: href("projectDays", { id: projectId }),
    },
    {
      key: "team" as const,
      label: text("project.steps.team"),
      state:
        totals.count.filled > 0
          ? text("project.steps.team.done", { filled: totals.count.filled, total: totals.slots })
          : text("project.steps.team.empty"),
      to: null,
    },
  ];
  return (
    <nav aria-label={text("project.steps.label")} data-project-steps="">
      <ol className="m-0 grid list-none grid-cols-1 gap-2 p-0 sm:grid-cols-3">
        {steps.map((step, index) => {
          const body = (
            <>
              <span className="text-[13px] leading-5 font-medium">
                {index + 1} {step.label}
              </span>
              <span className="text-[13px] leading-5 text-text-secondary">{step.state}</span>
            </>
          );
          const box = cx(
            "flex flex-col rounded-md border px-3 py-2",
            current === step.key ? "border-interactive bg-interactive-subtle" : "border-border-subtle bg-surface",
          );
          return (
            <li key={step.key} aria-current={current === step.key ? "step" : undefined}>
              {step.to ? (
                <Link to={step.to} className={cx(box, "no-underline text-text-primary hover:border-border-default")}>
                  {body}
                </Link>
              ) : (
                <div className={box}>{body}</div>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
