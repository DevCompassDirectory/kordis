// Mijn mensen (F4 9, FLOWS KE-5, ARCHITECTUUR 3.77). On his own accepted job a zzp'er sees whom he takes along
// and takes someone along. He is their client and makes their dossier. With Zelf mensen inhuren off, the way
// to turn it on.
import { useQuery } from "@tanstack/react-query";
import { useActiveParty } from "~/core/auth/activeParty";
import { formatDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { statusLabelKey } from "~/core/status/labels";
import { Button, Card } from "~/core/ui";
import { fetchCrew } from "~/modules/jobs/jobs";

export function CrewBlock({ jobId }: { jobId: string }) {
  const text = useText();
  const party = useActiveParty();
  const crew = useQuery({ queryKey: ["crew", jobId], queryFn: () => fetchCrew(jobId) });
  if (party.status !== "ready" || crew.isPending || crew.isError) return null;
  const on = party.party.canHostProjects;
  const people = crew.data;
  return (
    <section data-job-crew className="flex flex-col gap-2">
      <h2 className="m-0 text-[17px] leading-[26px] font-medium">{text("job.crew.title")}</h2>
      <Card>
        <div className="flex flex-col gap-4 text-[15px] leading-6">
          <p className="m-0 text-text-secondary">{text("job.crew.note")}</p>
          {people.length === 0 ? (
            <p className="m-0">{text("job.crew.empty")}</p>
          ) : (
            <>
              <p className="m-0 font-medium">{text("job.crew.count", { count: people.length })}</p>
              <ul className="m-0 flex list-none flex-col gap-3 p-0">
                {people.map((p) => (
                  <li key={p.bookingId} data-crew={p.state} className="flex flex-col">
                    <span className="font-medium">{p.name}</span>
                    {p.roleNames.length > 0 && <span>{p.roleNames.join(", ")}</span>}
                    <span className="text-text-secondary tabular-nums">
                      {text("job.crew.days", { from: formatDay(p.startsOn), to: formatDay(p.endsOn) })} · {text(statusLabelKey.booking_state[p.state])}
                    </span>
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
      </Card>
    </section>
  );
}
