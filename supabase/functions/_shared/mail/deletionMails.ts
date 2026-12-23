// The mails of deleting an account (TEKSTEN-MAILS, H7, step 2.18). The request names the day it is carried
// out, with the button to H7 where Toch niet is. The mail after the deletion has no button and no link to
// the settings: the account is gone.
import { mailDate } from "./jobMails.ts";
import type { Mail } from "./send.ts";
import { mailText, render } from "./templates.ts";

/** Equal to the register in src/core/routing/paths.ts; a test keeps them equal. */
export const deletionPaths = { privacy: "/instellingen/privacy" } as const;

const footer = () => [mailText("footer.what"), mailText("footer.who"), mailText("footer.notYou")];

export const deletionPrivacyUrl = (origin: string) => `${origin}${deletionPaths.privacy}`;

/** The request is in: the day of `dueOn` (a day without a time), until which Toch niet works. */
export function deletionRequestedMail(origin: string, to: string, dueOn: string, toName?: string): Mail {
  const values = { date: mailDate(dueOn) };
  const { text, html } = render({
    paragraphs: [mailText("delete.requested", "body", values)],
    button: { label: mailText("delete.requested", "button", values), url: deletionPrivacyUrl(origin) },
    footer: footer(),
  });
  return {
    kind: "delete.requested",
    to,
    ...(toName ? { toName } : {}),
    subject: mailText("delete.requested", "subject", values),
    text,
    html,
  };
}

/** The account is deleted. To the old address; no button. */
export function deletionDoneMail(to: string, toName?: string): Mail {
  const { text, html } = render({ paragraphs: [mailText("delete.done")], footer: footer() });
  return { kind: "delete.done", to, ...(toName ? { toName } : {}), subject: mailText("delete.done", "subject"), text, html };
}
