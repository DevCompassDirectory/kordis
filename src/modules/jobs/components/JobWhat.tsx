// Wie en wat (D2 3.1, F4): the company, the project, the place, the days and who to ask. Once he accepted, the
// projectleider op locatie with a phone number and an e-mail address to tap (ARCHITECTUUR 3.98).
import { formatDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { Avatar } from "~/core/ui";
import { countryKey, type Job } from "~/modules/jobs/jobs";
import { jobBlock, jobBlockTitle } from "~/modules/jobs/components/block";

/** With compact, only what the head of the page does not say: the place, the country and who to ask (D.8). */
export function JobWhat({ job, compact = false }: { job: Job; compact?: boolean }) {
  const text = useText();
  const where = job.locationName && job.city ? text("job.what.where", { location: job.locationName, city: job.city }) : (job.locationName ?? job.city);
  return (
    <section data-job-block="what" className={jobBlock}>
      <h2 className={jobBlockTitle}>{text(compact ? "job.what.place" : "job.what.title")}</h2>
      <div className="flex flex-col gap-1 text-[14px] leading-[22px]">
        {/* The head of the page says who, what and when; on the page these lines stay for D2 without a head. */}
        {!compact && <p className="m-0 font-medium">{job.projectName}</p>}
        {!compact && <p className="m-0">{job.orgName}</p>}
        {where && <p className="m-0">{where}</p>}
        {!compact && <p className="m-0 tabular-nums">{text("job.days", { from: formatDay(job.startsOn), to: formatDay(job.endsOn) })}</p>}
        {job.countryCode !== "NL" && <p className="m-0">{text("job.what.country", { country: text(countryKey(job.countryCode)) })}</p>}
        {job.contactName && <p className="m-0 text-text-secondary">{text("job.what.contact", { name: job.contactName })}</p>}
        {job.onSite && (
          <div data-job-onsite="" className="mt-2 flex min-w-0 items-start gap-3 border-t border-border-subtle pt-3">
            {job.onSite.name && <Avatar name={job.onSite.name} size="md" />}
            <div className="flex min-w-0 flex-col gap-0.5">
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
          </div>
        )}
      </div>
    </section>
  );
}
