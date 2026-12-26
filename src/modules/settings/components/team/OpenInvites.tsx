// Open uitnodigingen (H3 3 point 3): to whom, which role, sent on, valid until. Opnieuw sturen and Intrekken.
// Opnieuw sturen sends no roles: the new link keeps the roles and the name of the open one (create_org_invite, 0084).
import { type TeamInvite, inviteMember, revokeInvite } from "~/core/auth/team";
import { formatMomentDate } from "~/core/i18n/format";
import "~/core/i18n/settings";
import { useText } from "~/core/i18n/useText";
import { Avatar, Button, List, ListRow, useToast } from "~/core/ui";
import { roleKey } from "~/modules/settings/components/team/roles";

export function OpenInvites({
  orgId,
  invites,
  onChanged,
}: {
  orgId: string;
  invites: TeamInvite[];
  onChanged: () => void;
}) {
  const text = useText();
  const toast = useToast();

  async function resend(invite: TeamInvite) {
    const result = await inviteMember(orgId, invite.email, invite.role);
    if (!result.ok) return toast.problem(text("common.error.generic"));
    toast.confirm(text("settings.team.open.resent", { email: invite.email }));
    onChanged();
  }

  async function revoke(invite: TeamInvite) {
    if (!(await revokeInvite(orgId, invite.id)))
      return toast.problem(text("common.error.generic"));
    toast.confirm(text("settings.team.open.revoked", { email: invite.email }));
    onChanged();
  }

  // In their card as the team: the avatar before the address, the dates and the role each in a column, the two
  // handlings on the right. On a phone they go under the address, each on a line of its own.
  return (
    <List bare columns={["minmax(0,1fr)", "auto", "auto", "auto"]}>
      {invites.map((invite) => (
        <ListRow
          key={invite.id}
          stackOnPhone
          lead={<Avatar name={invite.email} size="md" />}
          primary={
            <span className="[overflow-wrap:anywhere]">{invite.email}</span>
          }
          secondary={[
            // The two dates under each other, never broken inside a date.
            <span
              key="dates"
              className="flex flex-col text-[12px] leading-[18px] text-text-muted"
            >
              <span className="whitespace-nowrap">
                {text("settings.team.open.sent", {
                  date: formatMomentDate(invite.createdAt),
                })}
              </span>
              <span className="whitespace-nowrap">
                {text("settings.team.open.until", {
                  date: formatMomentDate(invite.expiresAt),
                })}
              </span>
            </span>,
            text(roleKey[invite.role]),
          ]}
          trailing={
            <span className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => void resend(invite)}
              >
                {text("settings.team.open.resend")}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => void revoke(invite)}
              >
                {text("settings.team.open.revoke")}
              </Button>
            </span>
          }
        />
      ))}
    </List>
  );
}
