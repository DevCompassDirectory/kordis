// The mails about signing (TEKSTEN-MAILS 5, DATABASE 7.1, ARCHITECTUUR 3.72). Never an outcome or a price.
// The link to D3 is the only place the token travels.
import type { Mail } from "./send.ts";
import { mailText, render } from "./templates.ts";

/** Equal to the register in src/core/routing/paths.ts; a test keeps them equal. */
export const signPaths = { sign: "/ondertekenen/" } as const;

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
