// The mails of a kennismaking (TEKSTEN-MAILS 3, D5, E10, F9, ARCHITECTUUR 3.64). A mail never carries an
// outcome or a price, and never a phone number. The link to D5 is the only place the token travels.
import type { Mail } from "./send.ts";
import { mailText, render } from "./templates.ts";

/** Equal to the register in src/core/routing/paths.ts; a test keeps them equal. */
export const introPaths = {
  intro: "/kennismaking/",
  person: "/netwerk/",
  client: "/opdrachtgevers/",
} as const;

type Key = "intro.toWorker" | "intro.fromWorker" | "intro.accepted" | "intro.declined";
const footer = () => [mailText("footer.what"), mailText("footer.who"), mailText("footer.notYou")];

function build(key: Key, to: string, url: string | null, values: Record<string, string>): Mail {
  const { text, html } = render({
    paragraphs: [mailText(key, "body", values)],
    ...(url ? { button: { label: mailText(key, "button", values), url } } : {}),
    footer: footer(),
  });
  return { kind: key, to, subject: mailText(key, "subject", values), text, html };
}

/** A company invites a zzp'er: the name of the sender and of the company. */
export const introToWorkerMail = (origin: string, to: string, token: string, name: string, orgName: string) =>
  build("intro.toWorker", to, `${origin}${introPaths.intro}${token}`, { name, orgName });

/** A zzp'er invites a company: his name and that of his business. */
export const introFromWorkerMail = (origin: string, to: string, token: string, name: string, orgName: string) =>
  build("intro.fromWorker", to, `${origin}${introPaths.intro}${token}`, { name, orgName });

/** To the sender: the other side accepted. The button opens the relation on the side of the sender. */
export const introAcceptedMail = (origin: string, to: string, name: string, senderSide: "hiring_org" | "worker", connectionId: string) =>
  build("intro.accepted", to, `${origin}${senderSide === "hiring_org" ? introPaths.person : introPaths.client}${connectionId}`, { name });

/** To the sender: the invitation lapsed. No button. */
export const introDeclinedMail = (origin: string, to: string, name: string) => build("intro.declined", to, null, { name });
