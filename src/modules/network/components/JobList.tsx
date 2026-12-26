// Klussen bij jullie (E12 6) and Klussen bij {orgName} (F9 5): the project, with the role and the days on the line
// under it, and the state of the job on the right. A short list with a name and a state stays a List
// (ARCHITECTUUR 3.102); it lies in a card without padding, so its rows run from edge to edge. A job of the
// company links to its project; the zzp'er sees the list only.
import { Period, StatusChip } from "~/core/patterns";
import { href } from "~/core/routing/paths";
import type { BookingState } from "~/core/status/enums";
import { List, ListRow } from "~/core/ui";
import type { Job } from "~/modules/network/network";

export function JobList({
  jobs,
  empty,
  linked,
}: {
  jobs: Job[];
  empty: string;
  linked: boolean;
}) {
  if (jobs.length === 0)
    return (
      <p className="m-0 px-4 py-4 text-[14px] leading-[22px] text-text-secondary">
        {empty}
      </p>
    );
  return (
    <List bare columns={["minmax(0,1fr)", "auto"]}>
      {jobs.map((job) => (
        <ListRow
          key={job.bookingId}
          {...(linked && job.projectId
            ? { href: href("project", { id: job.projectId }) }
            : {})}
          primary={
            <span className="flex min-w-0 flex-col">
              <span
                data-job={job.bookingId}
                className="[overflow-wrap:anywhere]"
              >
                {job.projectName}
              </span>
              {/* The period stays whole: next to the chip it moves to its own line under the role (rule 11). */}
              <span className="flex flex-wrap gap-x-1 text-[12px] leading-[18px] font-normal text-text-muted tabular-nums">
                {job.roleName && (
                  <>
                    <span>{job.roleName}</span>
                    <span aria-hidden="true">·</span>
                  </>
                )}
                <span className="whitespace-nowrap">
                  <Period days={{ from: job.startsOn, to: job.endsOn }} />
                </span>
              </span>
            </span>
          }
          trailing={
            <StatusChip
              status={{ kind: "booking", state: job.state as BookingState }}
            />
          }
        />
      ))}
    </List>
  );
}
