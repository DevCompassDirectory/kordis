// Verwijderen kan nog niet (H7 5): what has to happen first, a running job, a job of his company, or a
// company without another owner (deletion_blockers_for, 0059). The lines also stand under the line that
// deletion was asked for, while it waits (DeletionNotice).
import "~/core/i18n/privacy";
import { useText } from "~/core/i18n/useText";
import { InlineNotice } from "~/core/ui";
import type { Blocker } from "~/modules/settings/privacy";

export function BlockerLines({ blockers }: { blockers: Blocker[] }) {
  const text = useText();
  const line = (blocker: Blocker) =>
    blocker.code === "running_job"
      ? text("privacy.delete.blocked.jobs", { count: blocker.count ?? 1 })
      : blocker.code === "open_hiring"
        ? text("privacy.delete.blocked.hiring", { count: blocker.count ?? 1 })
        : text("privacy.delete.blocked.owner", { orgName: blocker.orgName ?? "" });
  return (
    <ul className="m-0 flex list-disc flex-col gap-1 pl-5">
      {blockers.map((blocker, index) => (
        <li key={`${blocker.code}-${index}`}>{line(blocker)}</li>
      ))}
    </ul>
  );
}

export function BlockerList({ blockers }: { blockers: Blocker[] }) {
  const text = useText();
  return <InlineNotice variant="alert" title={text("privacy.delete.blocked.title")} body={<BlockerLines blockers={blockers} />} />;
}
