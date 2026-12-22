// Wie en wat (D2 3.1, F4): the company, the project, the place, the days and who to ask.
import { formatDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { countryKey, type Job } from "~/modules/jobs/jobs";

export function JobWhat({ job }: { job: Job }) {
  const text = useText();
  const where = job.locationName && job.city ? text("job.what.where", { location: job.locationName, city: job.city }) : (job.locationName ?? job.city);
  return (
    <section data-job-block="what" className="flex flex-col gap-1.5 text-[15px] leading-6">
      <h2 className="m-0 mb-1 text-[17px] leading-6 font-medium">{text("job.what.title")}</h2>
      <p className="m-0 font-medium">{job.projectName}</p>
      <p className="m-0">{job.orgName}</p>
      {where && <p className="m-0">{where}</p>}
      <p className="m-0 tabular-nums">{text("job.days", { from: formatDay(job.startsOn), to: formatDay(job.endsOn) })}</p>
      {job.countryCode !== "NL" && <p className="m-0">{text("job.what.country", { country: text(countryKey(job.countryCode)) })}</p>}
      {job.contactName && <p className="m-0 text-text-secondary">{text("job.what.contact", { name: job.contactName })}</p>}
    </section>
  );
}
