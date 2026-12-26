// The mails of an invitation (TEKSTEN-MAILS 2 and 8, D1, ARCHITECTUUR 3.41). A mail never carries an outcome
// or a price. The link to the invitation is the only place the token travels. A crewlid in service (J13) gets
// mail.invite.crew, with mail.validUntil under the button (TEKSTEN-MAILS 8).
import { mailDate } from "./jobMails.ts";
import type { Mail } from "./send.ts";
import { mailText, render } from "./templates.ts";
import texts from "./nl.json" with { type: "json" };

/** Equal to the register in src/core/routing/paths.ts; a test keeps them equal. */
export const invitePaths = {
  invite: "/uitnodiging/",
  team: "/instellingen/team",
} as const;

export type InviteRole = "planner" | "project_lead" | "employee" | "crew";

/** The roles that mail.invite.member names; crew has its own mail. */
export type MemberRole = Exclude<InviteRole, "crew">;

const roleName = (role: MemberRole) => texts.shared[`common.role.${role}`];
const footer = () => [mailText("footer.what"), mailText("footer.who"), mailText("footer.notYou")];

type InviteKey = "invite.member" | "invite.crew" | "invite.pilot" | "member.declined" | "link.requested";

function build(key: InviteKey, to: string, url: string, values: Record<string, string>, underButton: string[] = []): Mail {
  const { text, html } = render({
    paragraphs: [mailText(key, "body", values)],
    button: { label: mailText(key, "button", values), url },
    underButton,
    footer: footer(),
  });
  return { kind: key, to, subject: mailText(key, "subject", values), text, html };
}

export const memberInviteMail = (origin: string, to: string, token: string, inviter: string, orgName: string, role: MemberRole) =>
  build("invite.member", to, `${origin}${invitePaths.invite}${token}`, { inviter, orgName, role: roleName(role).toLowerCase() });

/** Een crewlid uitnodigen (J13): the same link page as a colleague, until the day the link expires. */
export const crewInviteMail = (origin: string, to: string, token: string, inviter: string, orgName: string, expiresAt: string | null) =>
  build(
    "invite.crew",
    to,
    `${origin}${invitePaths.invite}${token}`,
    { inviter, orgName },
    expiresAt ? [mailText("validUntil", "body", { date: mailDate(expiresAt) })] : [],
  );

export const pilotInviteMail = (origin: string, to: string, token: string) =>
  build("invite.pilot", to, `${origin}${invitePaths.invite}${token}`, {});

export const memberDeclinedMail = (origin: string, to: string, email: string) =>
  build("member.declined", to, `${origin}${invitePaths.team}`, { email });

export const linkRequestedMail = (origin: string, to: string, name: string) =>
  build("link.requested", to, `${origin}${invitePaths.team}`, { name });
