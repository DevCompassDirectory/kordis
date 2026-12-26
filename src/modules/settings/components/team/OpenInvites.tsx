// Open uitnodigingen (H3 3 point 3): to whom, which role, sent on, valid until. Opnieuw sturen and Intrekken.
// Opnieuw sturen sends no roles: the new link keeps the roles and the name of the open one (create_org_invite, 0084).
import { type TeamInvite, inviteMember, revokeInvite } from "~/core/auth/team";
import { formatMomentDate } from "~/core/i18n/format";
import "~/core/i18n/settings";
import { useText } from "~/core/i18n/useText";
import { Button, List, ListRow, useToast } from "~/core/ui";
import { roleKey } from "~/modules/settings/components/team/roles";

export function OpenInvites({ orgId, invites, onChanged }: { orgId: string; invites: TeamInvite[]; onChanged: () => void }) {
  const text = useText();
  const toast = useToast();

  async function resend(invite: TeamInvite) {
    const result = await inviteMember(orgId, invite.email, invite.role);
    if (!result.ok) return toast.problem(text("common.error.generic"));
    toast.confirm(text("settings.team.open.resent", { email: invite.email }));
    onChanged();
  }

  async function revoke(invite: TeamInvite) {
    if (!(await revokeInvite(orgId, invite.id))) return toast.problem(text("common.error.generic"));
    toast.confirm(text("settings.team.open.revoked", { email: invite.email }));
    onChanged();
  }

  return (
    <List columns={["minmax(0,1fr)", "auto"]}>
      {invites.map((invite) => (
        <ListRow
          key={invite.id}
          stackOnPhone
          primary={
            <span className="flex flex-col">
              <span className="font-medium">{invite.email}</span>
              <span className="text-[13px] leading-5 text-text-secondary">
                {text(roleKey[invite.role])}
                {" · "}
                {text("settings.team.open.sent", { date: formatMomentDate(invite.createdAt) })}
                {" · "}
                {text("settings.team.open.until", { date: formatMomentDate(invite.expiresAt) })}
              </span>
            </span>
          }
          trailing={
            <span className="flex gap-2">
              <Button size="sm" variant="secondary" onClick={() => void resend(invite)}>
                {text("settings.team.open.resend")}
              </Button>
              <Button size="sm" variant="ghost" onClick={() => void revoke(invite)}>
                {text("settings.team.open.revoke")}
              </Button>
            </span>
          }
        />
      ))}
    </List>
  );
}
