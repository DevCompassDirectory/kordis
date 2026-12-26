// The team (H3 3 point 2): name, address, role, since when and the last sign-in. For each colleague the
// role can change at once, and the menu ⋯ has Eigenaarschap overdragen and, under a line, Toegang intrekken.
import { useState } from "react";
import {
  type InviteRole,
  type TeamMember,
  inviteRoles,
  memberName,
  removeMember,
  setMemberRole,
} from "~/core/auth/team";
import { formatMomentDate } from "~/core/i18n/format";
import "~/core/i18n/settings";
import { useText } from "~/core/i18n/useText";
import {
  Avatar,
  ConfirmDialog,
  Dropdown,
  List,
  ListRow,
  Select,
  useToast,
} from "~/core/ui";
import { roleKey } from "~/modules/settings/components/team/roles";
import { TransferOwnership } from "~/modules/settings/components/team/TransferOwnership";

/** The ⋯ of a row, quiet and as large as a small button, as on the rows of a project. Its name is the sr-only text. */
const menuButton =
  "inline-flex h-7 items-center rounded-sm border border-transparent px-2 text-[12px] font-medium text-text-secondary hover:bg-surface-sunken hover:text-text-primary";

interface Props {
  orgId: string;
  orgName: string;
  me: string;
  email: string;
  members: TeamMember[];
  onChanged: () => void;
  onTransferred: () => void;
}

export function MemberList({
  orgId,
  orgName,
  me,
  email,
  members,
  onChanged,
  onTransferred,
}: Props) {
  const text = useText();
  const toast = useToast();
  const [removing, setRemoving] = useState<TeamMember | null>(null);
  const [transferTo, setTransferTo] = useState<TeamMember | null>(null);

  async function changeRole(member: TeamMember, role: InviteRole) {
    if (role === member.role) return;
    const ok = await setMemberRole(orgId, member.profileId, role);
    if (!ok) return toast.problem(text("common.error.generic"));
    toast.confirm(
      text("settings.team.roleChanged", {
        name: memberName(member),
        role: text(roleKey[role]).toLowerCase(),
      }),
    );
    onChanged();
  }

  return (
    <>
      {/* One column per cell: who, the dates, and the role with its menu ⋯ beside it, also on a phone. The avatar
          shares the first column (ListRow lead) and stands beside the name and its one line, the address. */}
      <List bare columns={["minmax(0,1fr)", "auto", "auto"]}>
        {members.map((member) => {
          const name = memberName(member);
          const mine = member.profileId === me;
          const lead =
            member.role === "project_lead" && member.leadProjects === 0;
          return (
            <ListRow
              key={member.profileId}
              stackOnPhone
              lead={<Avatar name={name} size="md" />}
              primary={
                <span className="flex min-w-0 flex-col">
                  <span className="[overflow-wrap:anywhere]">
                    {name}
                    {mine && (
                      <span className="font-normal text-text-secondary">
                        {" "}
                        ({text("settings.team.you")})
                      </span>
                    )}
                  </span>
                  <span className="text-[12px] leading-[18px] font-normal text-text-muted [overflow-wrap:anywhere]">
                    {member.email}
                  </span>
                  {lead && (
                    <span className="mt-1 text-[13px] leading-5 font-normal text-text-secondary">
                      {text("settings.team.leadNoProject", {
                        name: member.firstName,
                      })}
                    </span>
                  )}
                </span>
              }
              secondary={[
                // The two dates under each other, never broken inside a date.
                <span
                  key="dates"
                  className="flex flex-col text-[12px] leading-[18px] text-text-muted"
                >
                  <span className="whitespace-nowrap">
                    {text("settings.team.since", {
                      date: formatMomentDate(member.joinedAt),
                    })}
                  </span>
                  <span className="whitespace-nowrap">
                    {member.lastSignInAt
                      ? text("settings.team.lastSeen", {
                          date: formatMomentDate(member.lastSignInAt),
                        })
                      : text("settings.team.neverSeen")}
                  </span>
                </span>,
                <span
                  key="role"
                  className="flex w-full flex-col gap-0.5 sm:w-auto"
                >
                  <span className="flex w-full items-center gap-1 sm:w-auto">
                    {member.role === "owner" || mine ? (
                      // As far in as the words of the select in the rows under it.
                      <span className="text-[13px] leading-5 text-text-secondary sm:pl-[11px]">
                        {text(roleKey[member.role])}
                      </span>
                    ) : (
                      // On a phone the role gets the width of the line under the name; from 560 pixels a column of its own.
                      <span className="block min-w-0 flex-1 sm:w-[180px] sm:flex-none">
                        <Select<InviteRole>
                          name={`role-${member.profileId}`}
                          label={text("settings.team.invite.role")}
                          size="sm"
                          value={member.role as InviteRole}
                          onChange={(role) => void changeRole(member, role)}
                          // A crewlid keeps his role until the owner gives him another (H3, J13 7).
                          options={[
                            ...inviteRoles,
                            ...(member.role === "crew"
                              ? (["crew"] as const)
                              : []),
                          ].map((value) => ({
                            value,
                            label: text(roleKey[value]),
                          }))}
                        />
                      </span>
                    )}
                    {member.role !== "owner" && (
                      <Dropdown
                        align="end"
                        trigger={
                          <>
                            <span
                              aria-hidden="true"
                              className="text-[16px] leading-none"
                            >
                              ⋯
                            </span>
                            <span className="sr-only">
                              {text("settings.team.actions", { name })}
                            </span>
                          </>
                        }
                        buttonClassName={menuButton}
                        items={[
                          {
                            label: text("settings.team.transfer"),
                            onSelect: () => setTransferTo(member),
                          },
                          {
                            label: text("settings.team.remove"),
                            onSelect: () => setRemoving(member),
                            danger: true,
                            divider: true,
                          },
                        ]}
                      />
                    )}
                  </span>
                  {/* A crewlid: under his role, what it means (MPB 13). */}
                  {member.role === "crew" && (
                    <span className="text-[12px] leading-[18px] text-text-muted sm:max-w-[212px] sm:pl-[11px]">
                      {text("settings.team.crew.row")}
                    </span>
                  )}
                </span>,
              ]}
            />
          );
        })}
      </List>
      {removing && (
        <ConfirmDialog
          open
          onClose={() => setRemoving(null)}
          variant="danger"
          title={text("settings.team.remove.title", {
            name: memberName(removing),
          })}
          body={text("settings.team.remove.body", {
            name: memberName(removing),
            orgName,
          })}
          confirmVerb={text("settings.team.remove")}
          onConfirm={async () => {
            if (!(await removeMember(orgId, removing.profileId)))
              throw new Error("remove_member");
            toast.confirm(
              text("settings.team.remove.done", { name: memberName(removing) }),
            );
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
