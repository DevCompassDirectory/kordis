// H3 Instellingen, Team en rollen (ARCHITECTUUR 3.44). For the owner only (the route wraps RequireRole).
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { useActiveParty } from "~/core/auth/activeParty";
import { useSession } from "~/core/auth/session";
import { startOfParty } from "~/core/auth/signIn";
import { fetchInvites, fetchTeam } from "~/core/auth/team";
import "~/core/i18n/settings";
import { useText } from "~/core/i18n/useText";
import { Card, ErrorState, Skeleton } from "~/core/ui";
import { InviteMember } from "~/modules/settings/components/team/InviteMember";
import { MemberList } from "~/modules/settings/components/team/MemberList";
import { OpenInvites } from "~/modules/settings/components/team/OpenInvites";
import { RoleRights } from "~/modules/settings/components/team/RoleRights";
import { SettingsShell } from "~/modules/settings/components/SettingsShell";

export default function TeamPage() {
  const text = useText();
  const session = useSession();
  const party = useActiveParty();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const ready = party.status === "ready" ? party.party : null;
  const orgId = ready?.orgId ?? null;
  const team = useQuery({
    queryKey: ["team", orgId],
    queryFn: () => fetchTeam(orgId!),
    enabled: orgId !== null,
  });
  const invites = useQuery({
    queryKey: ["teamInvites", orgId],
    queryFn: () => fetchInvites(orgId!),
    enabled: orgId !== null,
  });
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
          <ErrorState
            title={text("common.state.failed.title")}
            body={text("common.state.failed.body")}
            onRetry={refresh}
          />
        ) : (
          <>
            {/* The team as the Startpunt has its lists: a card with the count, Collega uitnodigen on the right of
                its header, the rows from edge to edge. */}
            <Card
              title={text("settings.team.members")}
              count={team.data.length}
              as="h2"
              flush
              action={
                <InviteMember
                  orgId={ready.orgId}
                  supplies={ready.canSupplyCrew === true}
                  onInvited={refresh}
                />
              }
            >
              {worker && (
                <p className="m-0 border-b border-border-subtle px-4 py-3 text-[13px] leading-5 text-text-secondary">
                  {text("settings.team.empty.worker")}
                </p>
              )}
              <MemberList
                orgId={ready.orgId}
                orgName={ready.name}
                me={me}
                email={email}
                members={team.data}
                onChanged={refresh}
                onTransferred={() => {
                  void queryClient.invalidateQueries({
                    queryKey: ["memberships"],
                  });
                  void navigate(startOfParty(ready));
                }}
              />
              {alone && (
                <div
                  data-team-alone=""
                  className="border-t border-border-subtle px-4 py-3.5"
                >
                  <p className="m-0 text-[14px] leading-[22px] font-semibold">
                    {text("settings.team.empty.title")}
                  </p>
                  <p className="m-0 text-[13px] leading-5 text-text-secondary">
                    {text("settings.team.empty.body")}
                  </p>
                </div>
              )}
            </Card>
            {invites.data && invites.data.length > 0 && (
              <Card
                title={text("settings.team.open")}
                count={invites.data.length}
                as="h2"
                flush
              >
                <OpenInvites
                  orgId={ready.orgId}
                  invites={invites.data}
                  onChanged={refresh}
                />
              </Card>
            )}
            <RoleRights />
          </>
        )}
      </SettingsShell>
    </div>
  );
}
