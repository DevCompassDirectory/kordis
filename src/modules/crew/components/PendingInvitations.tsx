// Uitnodigingen die openstaan (J13 3): an invitation with the role crew to someone in service, with his name and
// address, its roles and when it went. Herinner sends it again (invite-member revokes the old link); Intrekken through revoke_org_invite,
// which a planner may for the role crew (0084).
import { useState } from "react";
import { formatMomentDate } from "~/core/i18n/format";
import "~/core/i18n/crewSupply";
import { useText } from "~/core/i18n/useText";
import { RoleLabels } from "~/core/patterns";
import { Button, Card, useToast } from "~/core/ui";
import { type CrewInvitation, inviteCrewMember, revokeCrewInvite } from "~/modules/crew/crewMembers";
import { requestFailure } from "~/modules/crew/crewRequests";

export function PendingInvitations({ orgId, invitations, open, onChanged }: { orgId: string; invitations: CrewInvitation[]; open: boolean; onChanged: () => void }) {
  const text = useText();
  const toast = useToast();
  const [busy, setBusy] = useState<string | null>(null);
  if (invitations.length === 0) return null;

  async function remind(invite: CrewInvitation) {
    setBusy(invite.tokenId);
    const result = await inviteCrewMember(orgId, invite.email, invite.roles.map((r) => r.id), invite.name ?? undefined);
    setBusy(null);
    if (!result.ok) return toast.problem(text(requestFailure(result.error)));
    toast.confirm(text("crew.pending.reminded", { email: invite.email }));
    onChanged();
  }

  async function revoke(invite: CrewInvitation) {
    setBusy(invite.tokenId);
    const ok = await revokeCrewInvite(orgId, invite.tokenId);
    setBusy(null);
    if (!ok) return toast.problem(text("common.error.generic"));
    toast.confirm(text("crew.pending.revoked", { email: invite.email }));
    onChanged();
  }

  return (
    <Card title={text("crew.pending.title")}>
      <ul data-pending-invitations="" className="m-0 flex list-none flex-col divide-y divide-border-subtle p-0">
        {invitations.map((invite) => (
          <li key={invite.tokenId} className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 flex-col gap-1">
              {invite.name && <span className="text-[15px] font-medium">{invite.name}</span>}
              <span className={invite.name ? "text-[14px] leading-[22px] text-text-secondary" : "text-[15px] font-medium"}>{invite.email}</span>
              <span className="text-[13px] leading-5 text-text-secondary">
                {text("crew.kind.employee")} · {text("crew.pending.sent", { date: formatMomentDate(invite.sentAt) })}
              </span>
              <RoleLabels roles={invite.roles.map((r) => r.name)} />
            </div>
            <div className="flex flex-wrap gap-2">
              {open && (
                <Button variant="secondary" size="sm" loading={busy === invite.tokenId} onClick={() => void remind(invite)}>
                  {text("crew.pending.remind")}
                </Button>
              )}
              <Button variant="ghost" size="sm" disabled={busy === invite.tokenId} onClick={() => void revoke(invite)}>
                {text("crew.pending.revoke")}
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
