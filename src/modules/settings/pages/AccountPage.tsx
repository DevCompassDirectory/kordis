// H1 Instellingen, Account (ARCHITECTUUR 3.42). Naam, e-mailadres, wachtwoord, telefoonnummer, taal,
// weergave, ondernemingen en uitloggen. Also the entry of Instellingen, with its menu. Four cards: the fields
// of the person, signing in (with Uitloggen), the preferences, and the companies he works for.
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
import { SettingsBlock } from "~/core/patterns";
import { href } from "~/core/routing/paths";
import {
  Button,
  Card,
  ErrorState,
  Field,
  InlineNotice,
  Skeleton,
} from "~/core/ui";
import { EmailChange } from "~/modules/settings/components/EmailChange";
import { MyParties } from "~/modules/settings/components/MyParties";
import { NameFields } from "~/modules/settings/components/NameFields";
import { PasswordChange } from "~/modules/settings/components/PasswordChange";
import { SettingsShell } from "~/modules/settings/components/SettingsShell";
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
          <InlineNotice title={text("settings.account.email.done")} />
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
            <Card title={text("settings.account.details")} as="h2">
              <NameFields
                userId={userId!}
                profile={profile.data}
                soleTrader={party.party.kind === "sole_trader"}
                onSaved={setProfile}
              />
            </Card>
            <Card title={text("settings.account.signIn")} as="h2">
              <EmailChange
                email={profile.data.email}
                pending={pending.data ?? null}
                onPending={setPending}
              />
              <PasswordChange email={profile.data.email} />
              <SettingsBlock
                title={text("settings.account.logout")}
                control={
                  // Both framed, so their edges line up with the other buttons of the card, also on a phone. The
                  // title says Uitloggen; the buttons only say where, and the group carries the title along.
                  <div
                    role="group"
                    aria-label={text("settings.account.logout")}
                    className="flex flex-wrap gap-2"
                  >
                    <Button
                      variant="secondary"
                      loading={busy === "local"}
                      onClick={() => void leave("local")}
                    >
                      {text("settings.account.logout.here")}
                    </Button>
                    <Button
                      variant="secondary"
                      loading={busy === "global"}
                      onClick={() => void leave("global")}
                    >
                      {text("settings.account.logout.everywhere")}
                    </Button>
                  </div>
                }
              />
            </Card>
            <Card title={text("settings.account.preferences")} as="h2">
              <SettingsBlock
                title={text("settings.account.language")}
                description={text("settings.account.language.nl")}
              />
              <SettingsBlock
                title={text("settings.account.theme")}
                control={
                  // The title of the block names the choice; the Field gives it that name for a screen reader.
                  <Field label={text("settings.account.theme")} hideLabel>
                    <ThemeChoice />
                  </Field>
                }
              />
            </Card>
            <Card
              title={text("settings.account.orgs")}
              count={party.parties.length}
              as="h2"
              flush
            >
              <MyParties party={party.party} parties={party.parties} />
            </Card>
          </>
        )}
      </SettingsShell>
    </div>
  );
}
