// Verwijderen is aangevraagd (H7 5): a line at the top with the day it is carried out, and Toch niet. A job
// that came in during the grace period holds it: then the line says it waits for that job (DATABASE 3.2).
// Whatever holds it stands below, in the lines of BlockerList; a company without another owner only gives
// its own line, since that is no job.
import { useState } from "react";
import { formatDay } from "~/core/i18n/format";
import "~/core/i18n/privacy";
import { useText } from "~/core/i18n/useText";
import { Button, InlineNotice, useToast } from "~/core/ui";
import { BlockerLines } from "~/modules/settings/components/privacy/BlockerList";
import { type Blocker, cancelDeletion } from "~/modules/settings/privacy";

export interface DeletionNoticeProps {
  dueOn: string;
  blockers: Blocker[];
  onCancelled: () => void;
}

export function DeletionNotice({ dueOn, blockers, onCancelled }: DeletionNoticeProps) {
  const text = useText();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const waiting = blockers.some((blocker) => blocker.code === "running_job" || blocker.code === "open_hiring");

  async function cancel() {
    setBusy(true);
    const ok = await cancelDeletion();
    setBusy(false);
    if (!ok) return toast.problem(text("common.error.generic"));
    toast.confirm(text("privacy.delete.cancelled"));
    onCancelled();
  }

  return (
    <InlineNotice
      variant="alert"
      title={text("privacy.delete.requested", { date: formatDay(dueOn) })}
      body={
        blockers.length > 0 ? (
          <div className="flex flex-col gap-1">
            {waiting && <p className="m-0">{text("privacy.delete.waiting")}</p>}
            <BlockerLines blockers={blockers} />
          </div>
        ) : undefined
      }
      action={
        <Button size="sm" variant="secondary" loading={busy} onClick={() => void cancel()}>
          {text("privacy.delete.cancel")}
        </Button>
      }
    />
  );
}
