// The mails about an account (TEKSTEN-MAILS 2, ARCHITECTUUR 3.38 and 3.39). Sent by register-account and
// by auth-email, so the same mail has the same text and link wherever it starts.
import type { Mail } from "./send.ts";
import { mailText, render } from "./templates.ts";

/** Equal to the register in src/core/routing/paths.ts; the tests keep them equal. */
export const authPaths = {
  login: "/inloggen",
  forgotPassword: "/wachtwoord-vergeten",
  resetPassword: "/wachtwoord-herstellen",
  confirmEmail: "/e-mail-bevestigen",
} as const;

type AuthMail = "auth.confirm" | "auth.exists" | "auth.reset" | "auth.passwordChanged" | "auth.emailNew";

const footer = () => [mailText("footer.what"), mailText("footer.who"), mailText("footer.notYou")];

function build(key: AuthMail, to: string, url: string, userId?: string): Mail {
  const { text, html } = render({ paragraphs: [mailText(key)], button: { label: mailText(key, "button"), url }, footer: footer() });
  return { kind: key, to, subject: mailText(key, "subject"), text, html, ...(userId ? { subjectTable: "profiles", subjectId: userId } : {}) };
}

const withToken = (origin: string, path: string, tokenHash: string) => `${origin}${path}?token_hash=${encodeURIComponent(tokenHash)}`;

export const confirmMail = (origin: string, to: string, tokenHash: string, userId?: string) =>
  build("auth.confirm", to, withToken(origin, authPaths.confirmEmail, tokenHash), userId);
export const existsMail = (origin: string, to: string) => build("auth.exists", to, `${origin}${authPaths.login}`);
export const resetMail = (origin: string, to: string, tokenHash: string, userId?: string) =>
  build("auth.reset", to, withToken(origin, authPaths.resetPassword, tokenHash), userId);
export const passwordChangedMail = (origin: string, to: string, userId?: string) =>
  build("auth.passwordChanged", to, `${origin}${authPaths.forgotPassword}`, userId);

/** The link to confirm a new address goes to C4 with the kind, so C4 knows it is a change (H1, ARCHITECTUUR 3.42). */
export const emailNewMail = (origin: string, to: string, tokenHash: string, userId?: string) =>
  build("auth.emailNew", to, `${withToken(origin, authPaths.confirmEmail, tokenHash)}&type=email_change`, userId);

/** The notice to the old address: no button, the change is not done yet (TEKSTEN-MAILS 2). */
export function emailOldMail(to: string, newEmail: string, userId?: string): Mail {
  const { text, html } = render({ paragraphs: [mailText("auth.emailOld", "body", { email: newEmail })], footer: footer() });
  return { kind: "auth.emailOld", to, subject: mailText("auth.emailOld", "subject"), text, html, ...(userId ? { subjectTable: "profiles", subjectId: userId } : {}) };
}

/** A token of Supabase as it may travel in a link. */
export const tokenHashPattern = /^[A-Za-z0-9_-]{8,200}$/;
