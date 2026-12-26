// H7 Instellingen, Gegevens en privacy (step 2.18, FLOWS KE-14). For everyone with an account: what Kordis
// has of you, who sees what, a copy of your data, what you accepted, looking along by Kordis, and deleting
// the account. Read through privacy_overview, for the person and the party he works for.
import { useEffect, useState } from "react";
import { useActiveParty } from "~/core/auth/activeParty";
import { useSession } from "~/core/auth/session";
import "~/core/i18n/privacy";
import "~/core/i18n/settings";
import { useText } from "~/core/i18n/useText";
import { Card, ErrorState, Skeleton } from "~/core/ui";
import { AcceptedList } from "~/modules/settings/components/privacy/AcceptedList";
import { CopyBlock } from "~/modules/settings/components/privacy/CopyBlock";
import { DeleteAccount } from "~/modules/settings/components/privacy/DeleteAccount";
import { DeletionNotice } from "~/modules/settings/components/privacy/DeletionNotice";
import { HaveList } from "~/modules/settings/components/privacy/HaveList";
import { SeesList } from "~/modules/settings/components/privacy/SeesList";
import { SupportAccess } from "~/modules/settings/components/privacy/SupportAccess";
import { SettingsShell } from "~/modules/settings/components/SettingsShell";
import {
  type CopyBusy,
  copyIsBusy,
  copyWaitMs,
  pendingDeletion,
  usePrivacyOverview,
} from "~/modules/settings/privacy";

export default function PrivacyPage() {
  const text = useText();
  const session = useSession();
  const party = useActiveParty();
  const userId = session.status === "signed_in" ? session.userId : null;
  const email = session.status === "signed_in" ? (session.email ?? "") : "";
  const orgId = party.status === "ready" ? party.party.orgId : null;
  const [copyBusy, setCopyBusy] = useState<CopyBusy>(null);
  const overview = usePrivacyOverview(
    userId,
    orgId,
    party.status === "ready",
    copyBusy,
  );
  const data = overview.data ?? null;
  const busy = copyIsBusy(copyBusy, data);
  // No newer copy after two minutes: stop asking, say it did not work, and Vraag een kopie works again. The
  // notice stays until a newer copy is there or he asks again.
  const [copyFailed, setCopyFailed] = useState<CopyBusy>(null);
  const failed = copyIsBusy(copyFailed, data);
  useEffect(() => {
    if (!busy) return;
    const timer = setTimeout(() => {
      setCopyFailed(copyBusy);
      setCopyBusy(null);
    }, copyWaitMs);
    return () => clearTimeout(timer);
  }, [busy, copyBusy]);
  const refresh = () => void overview.refetch();
  const pending = data ? pendingDeletion(data) : null;

  return (
    <div data-page="settings-privacy">
      <SettingsShell title={text("privacy.title")}>
        {overview.isError || (overview.isSuccess && data === null) ? (
          <ErrorState
            title={text("common.state.failed.title")}
            body={text("common.state.failed.body")}
            onRetry={refresh}
          />
        ) : !data ? (
          <div aria-hidden="true" className="flex flex-col gap-4">
            <Skeleton shape="card" />
            <Skeleton shape="card" />
          </div>
        ) : (
          <>
            {pending && (
              <DeletionNotice
                dueOn={pending.dueOn}
                blockers={data.blockers}
                onCancelled={refresh}
              />
            )}
            <Card title={text("privacy.have.title")} as="h2">
              <HaveList />
            </Card>
            <Card title={text("privacy.sees.title")} as="h2" flush>
              <SeesList rows={data.sharing} />
            </Card>
            <CopyBlock
              copy={data.copy}
              busy={busy}
              failed={failed}
              onRequested={() => {
                setCopyFailed(null);
                setCopyBusy({ since: data.copy?.createdAt ?? null });
                refresh();
              }}
            />
            <Card title={text("privacy.accepted.title")} as="h2">
              <AcceptedList rows={data.accepted} />
            </Card>
            <Card title={text("privacy.support.title")} as="h2">
              <SupportAccess
                support={data.support}
                orgId={orgId}
                onChanged={refresh}
              />
            </Card>
            {!pending && (
              <DeleteAccount
                email={email}
                blockers={data.blockers}
                onChanged={refresh}
              />
            )}
          </>
        )}
      </SettingsShell>
    </div>
  );
}
