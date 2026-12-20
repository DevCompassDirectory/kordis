// auth-email: the Send Email Hook of Supabase Auth (ARCHITECTUUR 3.4 and 3.38). Supabase calls this
// instead of sending a mail of its own, so every mail about an account has our texts and goes through
// our mail service. Only a call signed by Supabase counts. Step 0.4 sends the link for a new password
// and the notice that it changed; step 0.5 adds confirming an address.
import { siteOrigin } from "../_shared/http.ts";
import type { Mail, SendMail } from "../_shared/mail/send.ts";
import { mailText, render } from "../_shared/mail/templates.ts";
import { verifyWebhook } from "../_shared/webhook.ts";

/** The path of C6. Equal to resetPassword in src/core/routing/paths.ts; a test keeps them equal. */
export const resetPath = "/wachtwoord-herstellen";
export const forgotPath = "/wachtwoord-vergeten";

export interface HookPayload {
  user: { id: string; email: string };
  email_data: {
    token_hash?: string;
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

const footer = () => [mailText("footer.what"), mailText("footer.who"), mailText("footer.notYou")];

function mail(kind: string, to: string, key: "auth.reset" | "auth.passwordChanged", url: string, userId: string): Mail {
  const { text, html } = render({
    paragraphs: [mailText(key)],
    button: { label: mailText(key, "button"), url },
    footer: footer(),
  });
  return { kind, to, subject: mailText(key, "subject"), text, html, subjectTable: "profiles", subjectId: userId };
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

  if (data.email_action_type === "recovery") {
    if (!data.token_hash || !/^[A-Za-z0-9_-]{8,200}$/.test(data.token_hash)) return refuse(400, "token");
    const url = `${origin}${resetPath}?token_hash=${encodeURIComponent(data.token_hash)}`;
    const result = await deps.send(mail("auth.reset", to, "auth.reset", url, payload.user.id));
    return result.sent ? json(200, {}) : refuse(503, "mail");
  }
  if (data.email_action_type === "password_changed_notification") {
    // A notice: the password already changed, so a failed mail does not undo anything.
    await deps.send(mail("auth.passwordChanged", to, "auth.passwordChanged", `${origin}${forgotPath}`, payload.user.id));
    return json(200, {});
  }
  // A kind this step does not send yet: Supabase reports an error instead of sending its own text.
  return refuse(400, "kind");
}
