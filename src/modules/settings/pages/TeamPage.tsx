// H3 Instellingen, Team en rollen (ARCHITECTUUR 3.44). For the owner only (the route wraps RequireRole).
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { useActiveParty } from "~/core/auth/activeParty";
import { useSession } from "~/core/auth/session";
import { startOfParty } from "~/core/auth/signIn";
import { fetchInvites, fetchTeam } from "~/core/auth/team";
import "~/core/i18n/settings";
import { useText } from "~/core/i18n/useText";
import { EmptyState, ErrorState, Skeleton } from "~/core/ui";
import { InviteMember } from "~/modules/settings/components/team/InviteMember";
import { MemberList } from "~/modules/settings/components/team/MemberList";
import { OpenInvites } from "~/modules/settings/components/team/OpenInvites";
import { RoleRights } from "~/modules/settings/components/team/RoleRights";
import { SettingsSection, SettingsShell } from "~/modules/settings/components/SettingsShell";

export default function TeamPage() {
  const text = useText();
  const session = useSession();
  const party = useActiveParty();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const ready = party.status === "ready" ? party.party : null;
  const orgId = ready?.orgId ?? null;
  const team = useQuery({ queryKey: ["team", orgId], queryFn: () => fetchTeam(orgId!), enabled: orgId !== null });
  const invites = useQuery({ queryKey: ["teamInvites", orgId], queryFn: () => fetchInvites(orgId!), enabled: orgId !== null });
  const refresh = () => {
    void team.refetch();
    void invites.refetch();
  };
  const me = session.status === "signed_in" ? session.userId : "";
  const email = session.status === "signed_in" ? (session.email ?? "") : "";
  const alone = team.data !== undefined && team.data.length <= 1;
  const worker = ready?.kind === "sole_trader";

  return (
    <div data-page="settings-team">
      <SettingsShell title={text("settings.team.title")}>
        {!ready || team.isPending ? (
          <div aria-hidden="true" className="flex flex-col gap-4">
            <Skeleton shape="card" />
            <Skeleton shape="card" />
          </div>
        ) : team.isError ? (
          <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={refresh} />
        ) : (
          <>
            <SettingsSection>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-[15px] leading-6 text-text-secondary">{worker ? text("settings.team.empty.worker") : null}</span>
                <InviteMember orgId={ready.orgId} supplies={ready.canSupplyCrew === true} onInvited={refresh} />
              </div>
              <MemberList
                orgId={ready.orgId}
                orgName={ready.name}
                me={me}
                email={email}
                members={team.data}
                onChanged={refresh}
                onTransferred={() => {
                  void queryClient.invalidateQueries({ queryKey: ["memberships"] });
                  void navigate(startOfParty(ready));
                }}
              />
              {alone && <EmptyState title={text("settings.team.empty.title")} body={text("settings.team.empty.body")} />}
            </SettingsSection>
            {invites.data && invites.data.length > 0 && (
              <SettingsSection title={text("settings.team.open")}>
                <OpenInvites orgId={ready.orgId} invites={invites.data} onChanged={refresh} />
              </SettingsSection>
            )}
            <SettingsSection>
              <RoleRights />
            </SettingsSection>
          </>
        )}
      </SettingsShell>
    </div>
  );
}
