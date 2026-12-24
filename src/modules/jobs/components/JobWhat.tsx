// Wie en wat (D2 3.1, F4): the company, the project, the place, the days and who to ask. Once he accepted, the
// projectleider op locatie with a phone number and an e-mail address to tap (ARCHITECTUUR 3.98).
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
      {job.onSite && (
        <div data-job-onsite="" className="mt-1 flex flex-col gap-0.5">
          <p className="m-0 font-medium">{job.onSite.name ? text("job.what.onSite", { name: job.onSite.name }) : text("job.what.onSite.unnamed")}</p>
          {job.onSite.phone && (
            <a className="w-fit text-interactive tabular-nums" href={`tel:${job.onSite.phone.replace(/[^0-9+]/g, "")}`}>
              {job.onSite.phone}
            </a>
          )}
          {job.onSite.email && (
            <a className="w-fit text-interactive" href={`mailto:${job.onSite.email}`}>
              {job.onSite.email}
            </a>
          )}
        </div>
      )}
    </section>
  );
}
