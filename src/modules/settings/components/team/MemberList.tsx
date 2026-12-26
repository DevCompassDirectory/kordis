// The team (H3 3 point 2): name, address, role, since when and the last sign-in. For each colleague the
// role can change at once, and the menu has Toegang intrekken and Eigenaarschap overdragen.
import { useState } from "react";
import { type InviteRole, type TeamMember, inviteRoles, memberName, removeMember, setMemberRole } from "~/core/auth/team";
import { formatMomentDate } from "~/core/i18n/format";
import "~/core/i18n/settings";
import { useText } from "~/core/i18n/useText";
import { ConfirmDialog, Dropdown, List, ListRow, Select, useToast } from "~/core/ui";
import { roleKey } from "~/modules/settings/components/team/roles";
import { TransferOwnership } from "~/modules/settings/components/team/TransferOwnership";

interface Props {
  orgId: string;
  orgName: string;
  me: string;
  email: string;
  members: TeamMember[];
  onChanged: () => void;
  onTransferred: () => void;
}

export function MemberList({ orgId, orgName, me, email, members, onChanged, onTransferred }: Props) {
  const text = useText();
  const toast = useToast();
  const [removing, setRemoving] = useState<TeamMember | null>(null);
  const [transferTo, setTransferTo] = useState<TeamMember | null>(null);

  async function changeRole(member: TeamMember, role: InviteRole) {
    if (role === member.role) return;
    const ok = await setMemberRole(orgId, member.profileId, role);
    if (!ok) return toast.problem(text("common.error.generic"));
    toast.confirm(text("settings.team.roleChanged", { name: memberName(member), role: text(roleKey[role]).toLowerCase() }));
    onChanged();
  }

  return (
    <>
      <List columns={["minmax(0,1fr)", "180px", "auto"]}>
        {members.map((member) => {
          const name = memberName(member);
          const mine = member.profileId === me;
          const lead = member.role === "project_lead" && member.leadProjects === 0;
          return (
            <ListRow
              key={member.profileId}
              stackOnPhone
              primary={
                <span className="flex flex-col">
                  <span className="font-medium">
                    {name}
                    {mine && <span className="text-text-secondary"> ({text("settings.team.you")})</span>}
                  </span>
                  <span className="text-[13px] leading-5 text-text-secondary">{member.email}</span>
                  <span className="text-[13px] leading-5 text-text-secondary">
                    {text("settings.team.since", { date: formatMomentDate(member.joinedAt) })}
                    {" · "}
                    {member.lastSignInAt ? text("settings.team.lastSeen", { date: formatMomentDate(member.lastSignInAt) }) : text("settings.team.neverSeen")}
                  </span>
                  {member.role === "crew" && <span className="text-[13px] leading-5 text-text-secondary">{text("settings.team.crew.row")}</span>}
                  {lead && <span className="text-[13px] leading-5 text-text-secondary">{text("settings.team.leadNoProject", { name: member.firstName })}</span>}
                </span>
              }
              secondary={[
                member.role === "owner" || mine ? (
                  <span key="role">{text(roleKey[member.role])}</span>
                ) : (
                  <Select<InviteRole>
                    key="role"
                    name={`role-${member.profileId}`}
                    value={member.role as InviteRole}
                    onChange={(role) => void changeRole(member, role)}
                    // A crewlid keeps his role until the owner gives him another (H3, J13 7).
                    options={[...inviteRoles, ...(member.role === "crew" ? (["crew"] as const) : [])].map((value) => ({ value, label: text(roleKey[value]) }))}
                  />
                ),
              ]}
              trailing={
                member.role === "owner" ? undefined : (
                  <Dropdown
                    align="end"
                    trigger={<span>{text("settings.team.actions", { name })}</span>}
                    items={[
                      { label: text("settings.team.transfer"), onSelect: () => setTransferTo(member) },
                      { label: text("settings.team.remove"), onSelect: () => setRemoving(member), danger: true },
                    ]}
                  />
                )
              }
            />
          );
        })}
      </List>
      {removing && (
        <ConfirmDialog
          open
          onClose={() => setRemoving(null)}
          variant="danger"
          title={text("settings.team.remove.title", { name: memberName(removing) })}
          body={text("settings.team.remove.body", { name: memberName(removing), orgName })}
          confirmVerb={text("settings.team.remove")}
          onConfirm={async () => {
            if (!(await removeMember(orgId, removing.profileId))) throw new Error("remove_member");
            toast.confirm(text("settings.team.remove.done", { name: memberName(removing) }));
            setRemoving(null);
            onChanged();
          }}
        />
      )}
      {transferTo && (
        <TransferOwnership
          open
          onClose={() => setTransferTo(null)}
          orgId={orgId}
          orgName={orgName}
          member={transferTo}
          email={email}
          onDone={(name) => {
            toast.confirm(text("settings.team.transfer.done", { name }));
            setTransferTo(null);
            onTransferred();
          }}
        />
      )}
    </>
  );
}
