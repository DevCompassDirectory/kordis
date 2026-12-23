// The mail when the copy of your own data is ready (TEKSTEN-MAILS, H7, step 2.18). It says only that the copy is
// there and for how long: never what is in it. The button goes to H7, where the copy is fetched with a session;
// the mail itself carries no link to the file.
import type { Mail } from "./send.ts";
import { mailText, render } from "./templates.ts";

/** Equal to settingsPrivacy in src/core/routing/paths.ts; a test keeps them equal. */
export const copyPaths = { privacy: "/instellingen/privacy" } as const;

const footer = () => [mailText("footer.what"), mailText("footer.who"), mailText("footer.notYou")];

export const copyReadyUrl = (origin: string) => `${origin}${copyPaths.privacy}`;

export function copyReadyMail(origin: string, to: string, toName?: string): Mail {
  const { text, html } = render({
    paragraphs: [mailText("copy.ready")],
    button: { label: mailText("copy.ready", "button"), url: copyReadyUrl(origin) },
    footer: footer(),
  });
  return { kind: "copy.ready", to, ...(toName ? { toName } : {}), subject: mailText("copy.ready", "subject"), text, html };
}
