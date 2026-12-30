// Wat er van je gevraagd wordt (D2 3.4): the certificates of all roles together. With an account each has
// its stand; without, only the list. Each says why it is asked: the company asks it for this job. That it
// is required by law only when the kind carries that note (D2 8).
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import type { Job, RequiredStatus } from "~/modules/jobs/jobs";
import { jobBlock, jobBlockTitle } from "~/modules/jobs/components/block";

const statusKey: Record<Exclude<RequiredStatus, null>, TextKey> = {
  has: "job.required.has",
  expires: "job.required.expires",
  missing: "status.certificate.missing",
  manual: "job.required.manual",
};

/** heading certificates: on the right of the job page (O.36), where the role is already in the head. */
export function JobRequired({ job, heading = "asked" }: { job: Job; heading?: "asked" | "certificates" }) {
  const text = useText();
  const known = job.intakeValid !== null;
  return (
    <section data-job-block="required" className={jobBlock}>
      <h2 className={jobBlockTitle}>{text(heading === "certificates" ? "job.required.certificates" : "job.required.title")}</h2>
      {job.required.length === 0 ? (
        <p className="m-0 text-[15px] leading-6 text-text-secondary">{text("job.required.none")}</p>
      ) : (
        <>
          <ul className="m-0 flex list-none flex-col gap-3 p-0">
            {job.required.map((r) => (
              <li key={`${r.typeKey}-${r.name}`} data-requirement={r.typeKey} data-status={r.status ?? ""} className="flex flex-col gap-0.5">
                <div className="flex flex-wrap justify-between gap-x-3 text-[15px] leading-6">
                  <span className="font-medium">{r.name}</span>
                  {r.status && <span className="text-text-secondary">{text(statusKey[r.status])}</span>}
                </div>
                <p className="m-0 text-[13px] leading-5 text-text-muted">{r.legalNote ?? text("job.required.why", { orgName: job.orgName })}</p>
              </li>
            ))}
          </ul>
          {!known && <p className="m-0 text-[14px] leading-[21px] text-text-secondary">{text("job.required.noAccount")}</p>}
        </>
      )}
    </section>
  );
}
