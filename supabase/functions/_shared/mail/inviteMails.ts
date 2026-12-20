// The mails of an invitation (TEKSTEN-MAILS 2, D1, ARCHITECTUUR 3.41). A mail never carries an outcome
// or a price. The link to the invitation is the only place the token travels.
import type { Mail } from "./send.ts";
import { mailText, render } from "./templates.ts";
import texts from "./nl.json" with { type: "json" };

/** Equal to the register in src/core/routing/paths.ts; a test keeps them equal. */
export const invitePaths = {
  invite: "/uitnodiging/",
  team: "/instellingen/team",
} as const;

export type InviteRole = "planner" | "project_lead" | "employee";

const roleName = (role: InviteRole) => texts.shared[`common.role.${role}`];
const footer = () => [mailText("footer.what"), mailText("footer.who"), mailText("footer.notYou")];

function build(key: "invite.member" | "invite.pilot" | "member.declined" | "link.requested", to: string, url: string, values: Record<string, string>): Mail {
  const { text, html } = render({
    paragraphs: [mailText(key, "body", values)],
    button: { label: mailText(key, "button", values), url },
    footer: footer(),
  });
  return { kind: key, to, subject: mailText(key, "subject", values), text, html };
}

export const memberInviteMail = (origin: string, to: string, token: string, inviter: string, orgName: string, role: InviteRole) =>
  build("invite.member", to, `${origin}${invitePaths.invite}${token}`, { inviter, orgName, role: roleName(role).toLowerCase() });

export const pilotInviteMail = (origin: string, to: string, token: string) =>
  build("invite.pilot", to, `${origin}${invitePaths.invite}${token}`, {});

export const memberDeclinedMail = (origin: string, to: string, email: string) =>
  build("member.declined", to, `${origin}${invitePaths.team}`, { email });

export const linkRequestedMail = (origin: string, to: string, name: string) =>
  build("link.requested", to, `${origin}${invitePaths.team}`, { name });
