// Klussen bij jullie (E12 6) and Klussen bij {orgName} (F9 5): project, role, period and the state of the
// job. A job of the company links to its project; the zzp'er sees the list only.
import { StatusChip } from "~/core/patterns";
import { formatDay } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import type { BookingState } from "~/core/status/enums";
import { List, ListRow } from "~/core/ui";
import type { Job } from "~/modules/network/network";

export function JobList({ jobs, empty, linked }: { jobs: Job[]; empty: string; linked: boolean }) {
  const text = useText();
  if (jobs.length === 0) return <p className="m-0 text-[15px] text-text-muted">{empty}</p>;
  return (
    <List columns={["minmax(0,1fr)", "auto", "auto"]}>
      {jobs.map((job) => (
        <ListRow
          key={job.bookingId}
          {...(linked && job.projectId ? { href: href("project", { id: job.projectId }) } : {})}
          stackOnPhone
          primary={<span data-job={job.bookingId}>{job.projectName}</span>}
          secondary={[job.roleName ?? "", text("common.period", { from: formatDay(job.startsOn), to: formatDay(job.endsOn) })]}
          trailing={<StatusChip status={{ kind: "booking", state: job.state as BookingState }} />}
        />
      ))}
    </List>
  );
}
