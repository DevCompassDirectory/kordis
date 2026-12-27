// Je rol (D2 3.2): one or more roles, each with its name and its days.
import { formatDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import type { Job } from "~/modules/jobs/jobs";
import { jobBlock, jobBlockTitle } from "~/modules/jobs/components/block";

export function JobRoles({ job }: { job: Job }) {
  const text = useText();
  if (job.roles.length === 0) return null;
  return (
    <section data-job-block="roles" className={jobBlock}>
      <h2 className={jobBlockTitle}>{text("job.roles.title")}</h2>
      <ul className="m-0 flex list-none flex-col gap-1.5 p-0 text-[15px] leading-6">
        {job.roles.map((role) => (
          <li key={`${role.name}-${role.startsOn}`} className="flex flex-wrap justify-between gap-x-3">
            <span>{role.name}</span>
            <span className="text-text-secondary tabular-nums">{text("job.days", { from: formatDay(role.startsOn), to: formatDay(role.endsOn) })}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
