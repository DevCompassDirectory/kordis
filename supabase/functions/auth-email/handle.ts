// auth-email: the Send Email Hook of Supabase Auth (ARCHITECTUUR 3.4 and 3.38). Supabase calls this
// instead of sending a mail of its own, so every mail about an account has our texts and goes through
// our mail service. Only a call signed by Supabase counts. Step 0.4 sends the link for a new password
// and the notice that it changed; since step 0.5 also the mail to confirm an address; since step 0.8 the
// two mails of a change of address (Secure email change off: only the new address confirms).
import { siteOrigin } from "../_shared/http.ts";
import { authPaths, confirmMail, emailNewMail, emailOldMail, passwordChangedMail, resetMail, tokenHashPattern } from "../_shared/mail/authMails.ts";
import type { SendMail } from "../_shared/mail/send.ts";
import { verifyWebhook } from "../_shared/webhook.ts";

/** The paths of C6 and C5. Equal to the register in src/core/routing/paths.ts; a test keeps them equal. */
export const resetPath = authPaths.resetPassword;
export const forgotPath = authPaths.forgotPassword;
export const confirmPath = authPaths.confirmEmail;

export interface HookPayload {
  user: { id: string; email: string; new_email?: string };
  email_data: {
    token_hash?: string;
    token_hash_new?: string;
    redirect_to?: string;
    site_url?: string;
    email_action_type: string;
  };
}

export interface Deps {
  secret: string | undefined;
  send: SendMail;
  origins: string[];
  now: () => Date;
}

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

/** The answer Supabase understands as a failure: then it shows the user an error, and sends nothing. */
const refuse = (status: number, message: string) => json(status, { error: { http_code: status, message } });

function originOf(url: string | undefined): string | null {
  try {
    return url ? new URL(url).origin : null;
  } catch {
    return null;
  }
}

export async function handle(request: Request, deps: Deps): Promise<Response> {
  if (request.method !== "POST") return refuse(405, "method");
  const body = await request.text();
  if (body.length > 20_000 || !(await verifyWebhook(deps.secret, request.headers, body, deps.now()))) return refuse(401, "signature");

  let payload: HookPayload;
  try {
    payload = JSON.parse(body) as HookPayload;
  } catch {
    return refuse(400, "body");
  }
  const to = payload.user?.email;
  const data = payload.email_data;
  if (!to || !data?.email_action_type) return refuse(400, "body");
  // The link only ever points to an address of our own, even if redirect_to says otherwise.
  const origin = siteOrigin(originOf(data.redirect_to), deps.origins);
  if (!origin) return refuse(500, "no site");

  // Confirming an address: Stuur de mail opnieuw on C4 asks Supabase, and Supabase asks us (ARCHITECTUUR 3.39).
  if (data.email_action_type === "recovery" || data.email_action_type === "signup") {
    if (!data.token_hash || !tokenHashPattern.test(data.token_hash)) return refuse(400, "token");
    const build = data.email_action_type === "recovery" ? resetMail : confirmMail;
    const result = await deps.send(build(origin, to, data.token_hash, payload.user.id));
    return result.sent ? json(200, {}) : refuse(503, "mail");
  }
  if (data.email_action_type === "password_changed_notification") {
    // A notice: the password already changed, so a failed mail does not undo anything.
    await deps.send(passwordChangedMail(origin, to, payload.user.id));
    return json(200, {});
  }
  if (data.email_action_type === "email_change") {
    // The new address confirms; the old one hears that it changes, without a link (H1 4).
    const hash = data.token_hash_new || data.token_hash;
    const newEmail = payload.user.new_email;
    if (!hash || !tokenHashPattern.test(hash) || !newEmail) return refuse(400, "token");
    const result = await deps.send(emailNewMail(origin, newEmail, hash, payload.user.id));
    if (!result.sent) return refuse(503, "mail");
    await deps.send(emailOldMail(to, newEmail, payload.user.id));
    return json(200, {});
  }
  // A kind this step does not send yet: Supabase reports an error instead of sending its own text.
  return refuse(400, "kind");
}
