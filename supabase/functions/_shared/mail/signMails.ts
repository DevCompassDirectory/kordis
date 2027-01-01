// The mails about signing (TEKSTEN-MAILS 5, DATABASE 7.1, ARCHITECTUUR 3.72). Never an outcome or a price.
// The link to D3 is the only place the token travels.
import { myJobUrl } from "./jobMails.ts";
import type { Mail } from "./send.ts";
import { mailText, render } from "./templates.ts";

/** Equal to the register in src/core/routing/paths.ts; a test keeps them equal. */
export const signPaths = { sign: "/ondertekenen/", signing: "/ondertekenen" } as const;

const footer = () => [mailText("footer.what"), mailText("footer.who"), mailText("footer.notYou")];

/** After locking: the zzp'er is asked to read and sign the assignment confirmation, without logging in. */
export function signRequestLockedMail(origin: string, to: string, token: string, orgName: string, projectName: string): Mail {
  const values = { orgName, projectName };
  const { text, html } = render({
    paragraphs: [mailText("sign.requestLocked", "body", values)],
    button: { label: mailText("sign.requestLocked", "button", values), url: `${origin}${signPaths.sign}${token}` },
    footer: footer(),
  });
  return { kind: "sign.requestLocked", to, subject: mailText("sign.requestLocked", "subject", values), text, html };
}

/** A request to sign a document that is not a confirmation of a locked dossier: a standing agreement. */
export function signRequestMail(origin: string, to: string, token: string, orgName: string, document: string): Mail {
  return linkMail("sign.request", origin, to, token, { orgName, document });
}

/** Herinner (G2): with a fresh link. */
export function signReminderMail(origin: string, to: string, token: string, orgName: string, document: string): Mail {
  return linkMail("sign.reminder", origin, to, token, { orgName, document });
}

function linkMail(key: "sign.request" | "sign.reminder", origin: string, to: string, token: string, values: Record<string, string>): Mail {
  const { text, html } = render({
    paragraphs: [mailText(key, "body", values)],
    button: { label: mailText(key, "button", values), url: `${origin}${signPaths.sign}${token}` },
    footer: footer(),
  });
  return { kind: key, to, subject: mailText(key, "subject", values), text, html };
}

/** To everyone who signed, once the last signature is there. The link goes to G2, signed in. */
export function signSignedMail(origin: string, to: string, name: string, document: string): Mail {
  return appMail("sign.signed", origin, to, { name, document });
}

/** To who asked: the signer will not sign. The reason stands with the document, not in the mail. */
export function signDeclinedMail(origin: string, to: string, name: string, document: string): Mail {
  return appMail("sign.declined", origin, to, { name, document });
}

function appMail(key: "sign.signed" | "sign.declined", origin: string, to: string, values: Record<string, string>): Mail {
  const { text, html } = render({
    paragraphs: [mailText(key, "body", values)],
    button: { label: mailText(key, "button", values), url: `${origin}${signPaths.signing}` },
    footer: footer(),
  });
  return { kind: key, to, subject: mailText(key, "subject", values), text, html };
}

/** To whoever had not signed yet: there is nothing left to sign. No button. */
export function signWithdrawnMail(to: string, orgName: string, document: string): Mail {
  const values = { orgName, document };
  const { text, html } = render({ paragraphs: [mailText("sign.withdrawn", "body", values)], footer: footer() });
  return { kind: "sign.withdrawn", to, subject: mailText("sign.withdrawn", "subject", values), text, html };
}

/** Herinner {naam} (E4.1): to a party, about the people he brought along who still have to sign. To his job. */
export function partyDocumentsReminderMail(
  origin: string,
  to: string,
  toName: string | null,
  v: { orgName: string; projectName: string; names: string[]; bookingId: string },
): Mail {
  const values = { orgName: v.orgName, projectName: v.projectName, names: new Intl.ListFormat("nl", { type: "conjunction" }).format(v.names) };
  const { text, html } = render({
    paragraphs: [mailText("dossier.documentsReminder", "body", values)],
    button: { label: mailText("dossier.documentsReminder", "button", values), url: myJobUrl(origin, v.bookingId) },
    footer: footer(),
  });
  return { kind: "dossier.documentsReminder", to, ...(toName ? { toName } : {}), subject: mailText("dossier.documentsReminder", "subject", values), text, html };
}
