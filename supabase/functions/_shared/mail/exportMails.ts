// The mail when an export made in the background is ready (TEKSTEN-MAILS, E7, step 2.17). It says only that
// the bundles are there: never which people, never an outcome. The button goes to E7, where the file is
// fetched with a session; the mail itself carries no link to the file.
import type { Mail } from "./send.ts";
import { mailText, render } from "./templates.ts";

/** Equal to the register in src/core/routing/paths.ts; a test keeps them equal. */
export const exportPaths = { dossiers: "/dossiers", ready: "export=ready" } as const;

const footer = () => [mailText("footer.what"), mailText("footer.who"), mailText("footer.notYou")];

export const exportReadyUrl = (origin: string) => `${origin}${exportPaths.dossiers}?${exportPaths.ready}`;

export function exportReadyMail(origin: string, to: string, toName?: string): Mail {
  const { text, html } = render({
    paragraphs: [mailText("export.ready")],
    button: { label: mailText("export.ready", "button"), url: exportReadyUrl(origin) },
    footer: footer(),
  });
  return { kind: "export.ready", to, ...(toName ? { toName } : {}), subject: mailText("export.ready", "subject"), text, html };
}
