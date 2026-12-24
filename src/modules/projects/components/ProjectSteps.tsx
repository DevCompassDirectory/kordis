// The steps of the work on a project (E4 10): 1 Project (the roles and the days with their shifts), 2 Inhuur,
// each with whether it is done, in words. Until the planning is confirmed. Then one line. Inhuur comes with P.9:
// until then its step is text without a link (ARCHITECTUUR 3.94, 3.98).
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
  current: "project" | "team" | null;
}

export function ProjectSteps({ projectId, roles, totals, confirmedAt, current }: ProjectStepsProps) {
  const text = useText();
  if (confirmedAt) {
    return <p className="m-0 text-[14px] leading-5 text-text-secondary">{text("project.steps.confirmed", { date: formatMomentDate(confirmedAt) })}</p>;
  }
  const roleWords = text("project.steps.roles.done", { count: roles });
  const steps = [
    {
      key: "project" as const,
      label: text("project.steps.project"),
      state:
        roles === 0
          ? text("project.steps.roles.empty")
          : totals.shifts === 0
            ? text("project.steps.project.noShifts", { roles: roleWords })
            : text("project.steps.project.done", {
                roles: roleWords,
                days: text("days.count.days", { count: totals.days }),
                shifts: text("shift.count", { count: totals.shifts }),
              }),
      to: href("projectRoles", { id: projectId }),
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
      <ol className="m-0 grid list-none grid-cols-1 gap-2 p-0 sm:grid-cols-2">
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
