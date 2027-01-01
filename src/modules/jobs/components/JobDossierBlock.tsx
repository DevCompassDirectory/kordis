// The words of a dossier, for Nog niet vastgelegd (D.8).
import "~/core/i18n/dossiers";
import { useQuery } from "@tanstack/react-query";
import { formatMomentDate } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { OutcomePill } from "~/core/patterns";
import { href } from "~/core/routing/paths";
import { Button, InfoTip, Pill } from "~/core/ui";
import { fetchJobDossier } from "~/modules/jobs/jobs";
import { jobBlock, jobBlockHead, jobBlockTitle } from "~/modules/jobs/components/block";

/** Het dossier (F4 7): before locking that the company works on it; after, the outcome and the way to E8. The ?
 * says it is the company's work and never holds up the job (O.51). */
export function JobDossierBlock({ bookingId, orgName }: { bookingId: string; orgName: string }) {
  const text = useText();
  const dossier = useQuery({ queryKey: ["jobDossier", bookingId], queryFn: () => fetchJobDossier(bookingId) });
  if (dossier.isPending || dossier.isError) return null;
  const d = dossier.data;
  return (
    <section data-job-dossier={d?.state ?? "busy"} className={jobBlock}>
      <div className={jobBlockHead}>
        <h2 className={`${jobBlockTitle} flex items-center gap-1`}>
          {text("job.dossier.title")}
          <InfoTip text={text("job.dossier.tip", { orgName })} />
        </h2>
        <Pill tone={d?.state === "locked" ? "brand" : "neutral"}>{d ? text(`status.dossier.${d.state}`) : text("dossier.outcome.notLocked")}</Pill>
      </div>
      <div className="rounded-md bg-surface-sunken px-3.5 py-3">
        {d ? (
          <div className="flex flex-col gap-3">
            <div>
              <OutcomePill outcome={d.outcome} />
            </div>
            {d.state === "withdrawn" && (
              <p className="m-0 text-[14px] text-text-secondary">
                {text("job.dossier.withdrawn", { date: d.withdrawnAt ? formatMomentDate(d.withdrawnAt) : "", reason: d.withdrawnReason ?? "" })}
              </p>
            )}
            <div>
              <Button variant="secondary" href={href("dossier", { id: d.id })}>
                {text("job.dossier.read")}
              </Button>
            </div>
          </div>
        ) : (
          <p className="m-0 text-[14px] leading-[22px] text-text-secondary">{text("job.dossier.busy", { orgName })}</p>
        )}
      </div>
    </section>
  );
}
