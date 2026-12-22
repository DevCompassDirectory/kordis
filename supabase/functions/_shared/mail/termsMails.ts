// The mails of a standing agreement (TEKSTEN-MAILS 3, E12, F9, ARCHITECTUUR 3.66). A mail never carries
// an outcome or a price: it says that something lies ready, and the button opens the relation on the side
// of whoever gets it. Afwijzen has no mail, only a notification.
import { introPaths } from "./introMails.ts";
import type { Mail } from "./send.ts";
import { mailText, render } from "./templates.ts";

type Key = "terms.proposed" | "terms.agreed" | "terms.ended" | "intro.toCompany";
export type Side = "hiring_org" | "worker";

const footer = () => [mailText("footer.what"), mailText("footer.who"), mailText("footer.notYou")];

/** The relation as the receiving side sees it: E12 for the company, F9 for the zzp'er. */
export const relationUrl = (origin: string, side: Side, connectionId: string) =>
  `${origin}${side === "hiring_org" ? introPaths.person : introPaths.client}${connectionId}`;

function build(key: Key, to: string, url: string, values: Record<string, string>): Mail {
  const { text, html } = render({
    paragraphs: [mailText(key, "body", values)],
    button: { label: mailText(key, "button", values), url },
    footer: footer(),
  });
  return { kind: key, to, subject: mailText(key, "subject", values), text, html };
}

export const termsProposedMail = (origin: string, to: string, name: string, side: Side, connectionId: string) =>
  build("terms.proposed", to, relationUrl(origin, side, connectionId), { name });

export const termsAgreedMail = (origin: string, to: string, name: string, side: Side, connectionId: string) =>
  build("terms.agreed", to, relationUrl(origin, side, connectionId), { name });

export const termsEndedMail = (origin: string, to: string, name: string, side: Side, connectionId: string) =>
  build("terms.ended", to, relationUrl(origin, side, connectionId), { name });

/** A zzp'er invites a company and sends his terms along (F9 4): the link to D5, as every invitation. */
export const introToCompanyMail = (origin: string, to: string, token: string, name: string, orgName: string) =>
  build("intro.toCompany", to, `${origin}${introPaths.intro}${token}`, { name, orgName });
