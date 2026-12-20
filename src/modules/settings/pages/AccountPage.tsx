// H1 Instellingen, Account (ARCHITECTUUR 3.42). Naam, e-mailadres, wachtwoord, telefoonnummer, taal,
// weergave, ondernemingen en uitloggen. Also the entry of Instellingen, with its menu.
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useLocation, useNavigate } from "react-router";
import {
  fetchProfile,
  pendingEmail,
  type Profile,
  signOutFrom,
} from "~/core/auth/account";
import { forgetParty, useActiveParty } from "~/core/auth/activeParty";
import { useSession } from "~/core/auth/session";
import "~/core/i18n/settings";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import { Button, ErrorState, InlineNotice, Skeleton } from "~/core/ui";
import { EmailChange } from "~/modules/settings/components/EmailChange";
import { MyParties } from "~/modules/settings/components/MyParties";
import { NameFields } from "~/modules/settings/components/NameFields";
import { PasswordChange } from "~/modules/settings/components/PasswordChange";
import {
  SettingsSection,
  SettingsShell,
} from "~/modules/settings/components/SettingsShell";
import { ThemeChoice } from "~/modules/settings/components/ThemeChoice";

export default function AccountPage() {
  const text = useText();
  const session = useSession();
  const party = useActiveParty();
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const userId = session.status === "signed_in" ? session.userId : null;
  const profile = useQuery({
    queryKey: ["profile", userId],
    queryFn: () => fetchProfile(userId!),
    enabled: userId !== null,
  });
  const pending = useQuery({
    queryKey: ["pendingEmail", userId],
    queryFn: pendingEmail,
    enabled: userId !== null,
  });
  const [busy, setBusy] = useState<"local" | "global" | null>(null);
  const changed =
    (location.state as { emailChanged?: boolean } | null)?.emailChanged ===
    true;

  async function leave(scope: "local" | "global") {
    setBusy(scope);
    await signOutFrom(scope);
    forgetParty(queryClient);
    void navigate(href("login"), { replace: true });
  }

  const setProfile = (next: Profile) =>
    queryClient.setQueryData(["profile", userId], next);
  const setPending = (next: string | null) =>
    queryClient.setQueryData(["pendingEmail", userId], next);

  return (
    <div data-page="settings-account">
      <SettingsShell title={text("settings.account.title")}>
        {changed && (
          <div className="mb-6">
            <InlineNotice title={text("settings.account.email.done")} />
          </div>
        )}
        {profile.isError ? (
          <ErrorState
            title={text("common.state.failed.title")}
            body={text("common.state.failed.body")}
            onRetry={() => void profile.refetch()}
          />
        ) : !profile.data || party.status !== "ready" ? (
          <div aria-hidden="true" className="flex flex-col gap-4">
            <Skeleton shape="card" />
            <Skeleton shape="card" />
          </div>
        ) : (
          <>
            <SettingsSection title={text("settings.account.name")}>
              <NameFields
                userId={userId!}
                profile={profile.data}
                soleTrader={party.party.kind === "sole_trader"}
                onSaved={setProfile}
              />
            </SettingsSection>
            <SettingsSection title={text("settings.account.email")}>
              <EmailChange
                email={profile.data.email}
                pending={pending.data ?? null}
                onPending={setPending}
              />
            </SettingsSection>
            <SettingsSection title={text("settings.account.password")}>
              <PasswordChange email={profile.data.email} />
            </SettingsSection>
            <SettingsSection title={text("settings.account.language")}>
              <p className="m-0 text-[15px] leading-6">
                {text("settings.account.language.nl")}
              </p>
            </SettingsSection>
            <SettingsSection
              title={text("settings.account.theme")}
              headingId="theme-heading"
            >
              <ThemeChoice labelledBy="theme-heading" />
            </SettingsSection>
            <SettingsSection title={text("settings.account.orgs")}>
              <MyParties party={party.party} parties={party.parties} />
            </SettingsSection>
            <SettingsSection title={text("settings.account.logout")}>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="secondary"
                  loading={busy === "local"}
                  onClick={() => void leave("local")}
                >
                  {text("settings.account.logout")}
                </Button>
                <Button
                  variant="ghost"
                  loading={busy === "global"}
                  onClick={() => void leave("global")}
                >
                  {text("settings.account.logoutAll")}
                </Button>
              </div>
            </SettingsSection>
          </>
        )}
      </SettingsShell>
    </div>
  );
}
