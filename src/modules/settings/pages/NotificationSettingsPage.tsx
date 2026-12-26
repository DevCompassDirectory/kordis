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
import { SettingsBlock } from "~/core/patterns";
import { Card, ErrorState, Skeleton, Switch } from "~/core/ui";
import {
  fetchPreferences,
  type MailGroup,
  mailGroups,
  type MailPreferences,
  notificationKeys,
  savePreference,
} from "~/modules/notifications";
import { SettingsShell } from "~/modules/settings/components/SettingsShell";

const groupKeys: Record<MailGroup, TextKey> = {
  booking: "notifSettings.group.booking",
  dossier: "notifSettings.group.dossier",
  network: "notifSettings.group.network",
  inquiry: "notifSettings.group.inquiry",
  planning: "notifSettings.group.planning",
  messages: "notifSettings.group.messages",
  crew: "notifSettings.group.crew",
  account: "notifSettings.group.account",
};

const whatKeys: Partial<Record<MailGroup, TextKey>> = {
  planning: "notifSettings.planning.what",
  messages: "notifSettings.messages.what",
  crew: "notifSettings.crew.what",
};

/** A group that cannot be turned off: on, with the reason, and no switch to touch. Its words stand where the
 * other rows have their switch, as high as a switch, so the right edge and the middle line up. */
function Always({ title, why }: { title: string; why: string }) {
  const text = useText();
  return (
    <SettingsBlock
      title={title}
      description={why}
      inline
      control={
        <span
          data-always=""
          className="inline-flex h-6 items-center text-[13px] leading-5 text-text-secondary"
        >
          {text("notifSettings.always")}
        </span>
      }
    />
  );
}

export default function NotificationSettingsPage() {
  const text = useText();
  const queryClient = useQueryClient();
  const preferences = useQuery({
    queryKey: notificationKeys.preferences,
    queryFn: fetchPreferences,
  });
  const [saved, setSaved] = useState<MailGroup | null>(null);
  const [failed, setFailed] = useState<MailGroup | null>(null);
  const save = useMutation({
    mutationFn: ({ group, on }: { group: MailGroup; on: boolean }) =>
      savePreference(group, on),
    onMutate: ({ group, on }) => {
      setFailed(null);
      const before = queryClient.getQueryData<MailPreferences>(
        notificationKeys.preferences,
      );
      if (before)
        queryClient.setQueryData<MailPreferences>(
          notificationKeys.preferences,
          { ...before, [group]: on },
        );
      return { before };
    },
    onSuccess: (_data, { group }) => setSaved(group),
    onError: (_error, { group }, context) => {
      if (context?.before)
        queryClient.setQueryData(notificationKeys.preferences, context.before);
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
      <SettingsShell
        title={text("notifSettings.title")}
        lead={text("notifSettings.lead")}
      >
        {preferences.isError ? (
          <ErrorState
            title={text("common.state.failed.title")}
            body={text("common.state.failed.body")}
            onRetry={() => void preferences.refetch()}
          />
        ) : !data ? (
          <div aria-hidden="true" className="flex flex-col gap-2">
            <Skeleton shape="row" />
            <Skeleton shape="row" />
          </div>
        ) : (
          <>
            {/* One row per group, as KORDIS-DESIGN 11.9: the group and what it holds on the left, the switch on
                the right, on a phone too. Opgeslagen stands left of the switch without moving anything. */}
            {/* The two notes in the footer of the card, as Agenda koppelen has its note. */}
            <Card
              title={text("notifSettings.byMail")}
              as="h2"
              footer={
                <div className="flex flex-col gap-1 text-[13px] leading-5 text-text-muted">
                  <p className="m-0">{text("notifSettings.bothOrgs")}</p>
                  <p className="m-0">{text("notifSettings.noAds")}</p>
                </div>
              }
            >
              {mailGroups
                .filter((group) => typeof data[group] === "boolean")
                .map((group) => {
                  const what = whatKeys[group];
                  const description =
                    group === "messages"
                      ? `${text("notifSettings.messages.what")} ${text("notifSettings.messages.muted")}`
                      : what
                        ? text(what)
                        : undefined;
                  return (
                    <SettingsBlock
                      key={group}
                      title={text(groupKeys[group])}
                      description={description}
                      inline
                      control={
                        <span
                          data-group={group}
                          className="relative flex items-center gap-3"
                        >
                          {/* On a phone the switch stays beside the title, and Opgeslagen floats left of it on
                              the line of the title, so the text never narrows while it shows. */}
                          <span
                            aria-live="polite"
                            data-saved=""
                            className="text-[13px] leading-5 whitespace-nowrap text-text-secondary max-sm:pointer-events-none max-sm:absolute max-sm:right-full max-sm:mr-3 sm:w-20 sm:text-right"
                          >
                            {saved === group ? text("notifSettings.saved") : ""}
                          </span>
                          <Switch
                            name={`mail-${group}`}
                            checked={data[group] === true}
                            label={text(groupKeys[group])}
                            hideLabel
                            onChange={(on) => save.mutate({ group, on })}
                          />
                        </span>
                      }
                    >
                      {failed === group && (
                        <p
                          role="alert"
                          className="m-0 text-[13px] leading-5 text-danger-fg"
                        >
                          {text("common.state.failed.title")}
                        </p>
                      )}
                    </SettingsBlock>
                  );
                })}
              <Always
                title={text("notifSettings.group.deadline")}
                why={text("notifSettings.deadline.why")}
              />
              <Always
                title={text("notifSettings.group.signing")}
                why={text("notifSettings.signing.why")}
              />
            </Card>
          </>
        )}
      </SettingsShell>
    </div>
  );
}
