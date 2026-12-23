import { useQuery } from "@tanstack/react-query";
import { formatMomentDate } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { OutcomePill } from "~/core/patterns";
import { href } from "~/core/routing/paths";
import { Button, Card } from "~/core/ui";
import { fetchJobDossier } from "~/modules/jobs/jobs";

/** Het dossier (F4 7): before locking that the company works on it; after, the outcome and the way to E8. */
export function JobDossierBlock({ bookingId, orgName }: { bookingId: string; orgName: string }) {
  const text = useText();
  const dossier = useQuery({ queryKey: ["jobDossier", bookingId], queryFn: () => fetchJobDossier(bookingId) });
  if (dossier.isPending || dossier.isError) return null;
  const d = dossier.data;
  return (
    <section data-job-dossier={d?.state ?? "busy"} className="flex flex-col gap-2">
      <h2 className="m-0 text-[17px] leading-[26px] font-medium">{text("job.dossier.title")}</h2>
      <Card>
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
          <p className="m-0 text-[14px] text-text-secondary">{text("job.dossier.busy", { orgName })}</p>
        )}
      </Card>
    </section>
  );
}
