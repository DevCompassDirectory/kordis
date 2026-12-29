// De afspraken (D2 3.3 and 3.6): the terms as they stand on the job, the standing agreement they come
// from, and the notice at the price. The terms stand before the button (D2 8).
import { learnTitle } from "~/core/content/learnIndex";
import { formatMomentDate } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { PresumptionNotice, TermsSummary } from "~/core/patterns";
import { href } from "~/core/routing/paths";
import type { Job } from "~/modules/jobs/jobs";
import { Pill } from "~/core/ui";
import { jobBlock, jobBlockHead, jobBlockTitle } from "~/modules/jobs/components/block";

export function JobTerms({ job }: { job: Job }) {
  const text = useText();
  if (!job.terms) return null;
  const origin = job.agreement
    ? {
        kind: "standing_agreement" as const,
        name: job.agreement.name,
        signedAt: job.agreement.signedAt,
      }
    : { kind: "job" as const };
  return (
    <section data-job-block="terms" className={jobBlock}>
      {/* Where the terms come from as a pill beside the title, as in the proef (D.8). */}
      <div className={jobBlockHead}>
        <h2 className={jobBlockTitle}>{text("job.terms.title")}</h2>
        <Pill tone={job.agreement ? "neutral" : "neutral"}>{text(job.agreement ? "job.terms.kind.standing" : "job.terms.kind.job")}</Pill>
      </div>
      {/* The h2 above already says De afspraken. */}
      <TermsSummary
        terms={job.terms}
        origin={origin}
        deviatesFromStanding={job.agreement?.deviates ?? false}
        heading={false}
      />
      <PresumptionNotice
        terms={job.terms}
        input={job.presumption}
        more={
          learnTitle("rechtsvermoeden") ? (
            <a
              href={href("blogPost", { slug: "rechtsvermoeden" })}
              target="_blank"
              rel="noopener"
              className="underline underline-offset-2"
            >
              {text("terms.presumption.more")}
            </a>
          ) : undefined
        }
      />
      {job.termsConfirmedAt && (
        <p className="m-0 text-[14px] leading-[21px] text-text-secondary">
          {text("job.terms.confirmed", {
            date: formatMomentDate(job.termsConfirmedAt),
          })}
        </p>
      )}
    </section>
  );
}
