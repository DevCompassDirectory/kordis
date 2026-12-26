// H5 Instellingen, Meldingsvoorkeuren (step 3.3, FLOWS KE-19, ARCHITECTUUR 3.84). In the app everything
// comes; here he chooses per group what also comes by mail. Termijnen and Verzoeken om te tekenen always come,
// with the reason. Every switch saves at once, with a short confirmation. The choices are his, in every
// company he works for. Planning and Crew leveren have a line under the switch (H5 10); Crew leveren only for who
// supplies crew.
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import "~/core/i18n/notifications";
import "~/core/i18n/settings";
import type { TextKey } from "~/core/i18n/resources";
import { useText } from "~/core/i18n/useText";
import { ErrorState, Skeleton, Switch } from "~/core/ui";
import { fetchPreferences, type MailGroup, mailGroups, type MailPreferences, notificationKeys, savePreference } from "~/modules/notifications";
import { SettingsSection, SettingsShell } from "~/modules/settings/components/SettingsShell";

const groupKeys: Record<MailGroup, TextKey> = {
  booking: "notifSettings.group.booking",
  dossier: "notifSettings.group.dossier",
  network: "notifSettings.group.network",
  inquiry: "notifSettings.group.inquiry",
  planning: "notifSettings.group.planning",
  crew: "notifSettings.group.crew",
  account: "notifSettings.group.account",
};

const whatKeys: Partial<Record<MailGroup, TextKey>> = {
  planning: "notifSettings.planning.what",
  crew: "notifSettings.crew.what",
};

/** A group that cannot be turned off: on, with the reason, and no switch to touch. */
function Always({ title, why }: { title: string; why: string }) {
  const text = useText();
  return (
    <div data-always="" className="flex flex-col gap-1 border-b border-border-subtle py-3 last:border-b-0">
      <div className="flex items-center gap-3">
        <span className="flex-1 text-[14px] leading-[22px]">{title}</span>
        <span className="text-[13px] leading-5 text-text-secondary">{text("notifSettings.always")}</span>
      </div>
      <p className="m-0 text-[13px] leading-5 text-text-muted">{why}</p>
    </div>
  );
}

export default function NotificationSettingsPage() {
  const text = useText();
  const queryClient = useQueryClient();
  const preferences = useQuery({ queryKey: notificationKeys.preferences, queryFn: fetchPreferences });
  const [saved, setSaved] = useState<MailGroup | null>(null);
  const [failed, setFailed] = useState<MailGroup | null>(null);
  const save = useMutation({
    mutationFn: ({ group, on }: { group: MailGroup; on: boolean }) => savePreference(group, on),
    onMutate: ({ group, on }) => {
      setFailed(null);
      const before = queryClient.getQueryData<MailPreferences>(notificationKeys.preferences);
      if (before) queryClient.setQueryData<MailPreferences>(notificationKeys.preferences, { ...before, [group]: on });
      return { before };
    },
    onSuccess: (_data, { group }) => setSaved(group),
    onError: (_error, { group }, context) => {
      if (context?.before) queryClient.setQueryData(notificationKeys.preferences, context.before);
      setFailed(group);
    },
  });
  useEffect(() => {
    if (!saved) return;
    const timer = setTimeout(() => setSaved(null), 3000);
    return () => clearTimeout(timer);
  }, [saved]);
  const data = preferences.data;

  return (
    <div data-page="settings-notifications">
      <SettingsShell title={text("notifSettings.title")}>
        <p className="m-0 mb-6 text-[14px] leading-[22px] text-text-secondary">{text("notifSettings.lead")}</p>
        {preferences.isError ? (
          <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={() => void preferences.refetch()} />
        ) : !data ? (
          <div aria-hidden="true" className="flex flex-col gap-2">
            <Skeleton shape="row" />
            <Skeleton shape="row" />
          </div>
        ) : (
          <>
            <SettingsSection>
              <div className="flex flex-col">
                {mailGroups
                  .filter((group) => typeof data[group] === "boolean")
                  .map((group) => {
                    const what = whatKeys[group];
                    return (
                      <div key={group} data-group={group} className="flex flex-col gap-1 border-b border-border-subtle py-3 last:border-b-0">
                        <div className="flex flex-wrap items-center gap-3">
                          <div className="flex-1">
                            <Switch name={`mail-${group}`} checked={data[group] === true} label={text(groupKeys[group])} onChange={(on) => save.mutate({ group, on })} />
                          </div>
                          <span aria-live="polite" className="text-[13px] leading-5 text-text-secondary">
                            {saved === group ? text("notifSettings.saved") : failed === group ? text("common.state.failed.title") : ""}
                          </span>
                        </div>
                        {what && <p className="m-0 text-[13px] leading-5 text-text-muted">{text(what)}</p>}
                      </div>
                    );
                  })}
                <Always title={text("notifSettings.group.deadline")} why={text("notifSettings.deadline.why")} />
                <Always title={text("notifSettings.group.signing")} why={text("notifSettings.signing.why")} />
              </div>
            </SettingsSection>
            <div className="mt-6 flex flex-col gap-2 text-[13px] leading-5 text-text-muted">
              <p className="m-0">{text("notifSettings.bothOrgs")}</p>
              <p className="m-0">{text("notifSettings.noAds")}</p>
            </div>
          </>
        )}
      </SettingsShell>
    </div>
  );
}
