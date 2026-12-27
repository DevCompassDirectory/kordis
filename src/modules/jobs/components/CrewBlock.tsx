// Mijn mensen (F4 9, FLOWS KE-5, ARCHITECTUUR 3.77). On his own accepted job a zzp'er sees whom he takes along
// and takes someone along. He is their client and makes their dossier. With Zelf mensen inhuren off, the way
// to turn it on. Per person the way to his dossier (P.23): it opens, or starts, on E9 to complete; when his role still
// has open questions, to that role first.
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { useActiveParty } from "~/core/auth/activeParty";
import "~/core/i18n/dossiers";
import { formatDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { statusLabelKey } from "~/core/status/labels";
import { Button, useToast } from "~/core/ui";
import { openDossier } from "~/modules/dossiers";
import { fetchCrew } from "~/modules/jobs/jobs";
import { jobBlock, jobBlockTitle } from "~/modules/jobs/components/block";

export function CrewBlock({ jobId }: { jobId: string }) {
  const text = useText();
  const party = useActiveParty();
  const crew = useQuery({ queryKey: ["crew", jobId], queryFn: () => fetchCrew(jobId) });
  const navigate = useNavigate();
  const toast = useToast();
  async function toDossier(bookingId: string) {
    const result = await openDossier(bookingId);
    if (result.code === "ok") void navigate(href("dossierComplete", { id: result.dossierId }));
    else if (result.code === "role_open") {
      toast.problem(text("complete.blocked.role", { role: result.roleName, count: result.count }));
      void navigate(href("jobRole", { id: jobId, roleId: result.roleId }));
    } else toast.problem(text("common.state.failed.title"));
  }
  if (party.status !== "ready" || crew.isPending || crew.isError) return null;
  const on = party.party.canHostProjects;
  const people = crew.data;
  return (
    <section data-job-crew className={jobBlock}>
      <h2 className={jobBlockTitle}>{text("job.crew.title")}</h2>
      {/* No card in the card of the block (D.8). */}
      <div>
        <div className="flex flex-col gap-3 text-[14px] leading-[22px]">
          <p className="m-0 text-text-secondary">{text("job.crew.note")}</p>
          {people.length === 0 ? (
            <p className="m-0">{text("job.crew.empty")}</p>
          ) : (
            <>
              <p className="m-0 font-medium">{text("job.crew.count", { count: people.length })}</p>
              <ul className="m-0 flex list-none flex-col gap-3 p-0">
                {people.map((p) => (
                  <li key={p.bookingId} data-crew={p.state} className="flex flex-wrap items-center justify-between gap-3">
                    <span className="flex min-w-0 flex-col">
                      <span className="font-medium">{p.name}</span>
                      {p.roleNames.length > 0 && <span>{p.roleNames.join(", ")}</span>}
                      <span className="text-text-secondary tabular-nums">
                        {text("job.crew.days", { from: formatDay(p.startsOn), to: formatDay(p.endsOn) })} · {text(statusLabelKey.booking_state[p.state])}
                      </span>
                    </span>
                    {(p.state === "sent" || p.state === "accepted") && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => void toDossier(p.bookingId)}
                      >
                        {text("job.crew.dossier", { name: p.name })}
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
            </>
          )}
          {on ? (
            <div>
              <Button variant="secondary" href={href("jobCrewHire", { id: jobId })}>
                {text("job.crew.add")}
              </Button>
            </div>
          ) : (
            <p className="m-0 text-text-secondary">{text("job.crew.off")}</p>
          )}
        </div>
      </div>
    </section>
  );
}
