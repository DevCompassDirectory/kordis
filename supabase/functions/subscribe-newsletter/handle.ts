// subscribe-newsletter: the form on Backstage and under every article (A22 9.2, ARCHITECTUUR 3.29).
// Open without a session. Order: count the attempt, drop what a program filled in, check the address,
// then newsletter_subscribe in the database, and the mail with the link when the database asks for
// one. The answer is always the same, so the form never tells who is on the list.
import { clientIp, corsHeaders, fail, ok, readObject, siteOrigin } from "../_shared/http.ts";
import type { Mail, SendMail } from "../_shared/mail/send.ts";
import { mailText, render } from "../_shared/mail/templates.ts";
import { type NewsletterSource, newsletterPaths, newsletterSchema } from "../_shared/newsletter.ts";
import { type RateLimitHit, limit } from "../_shared/rateLimit.ts";
import { tokenHash } from "../_shared/token.ts";

export const ACTION = "subscribe-newsletter";
export const MAX_PER_HOUR = 10;
const WINDOW_SECONDS = 3600;

export interface Deps {
  hit: RateLimitHit;
  /** newsletter_subscribe: true when a mail with the link must go out. */
  subscribe: (email: string, source: NewsletterSource, hash: string) => Promise<boolean>;
  send: SendMail;
  newToken: () => string;
  origins: string[];
  now: () => Date;
}

export async function handle(request: Request, deps: Deps): Promise<Response> {
  const origin = request.headers.get("origin");
  const headers = corsHeaders(origin, deps.origins);
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (request.method !== "POST") return fail({ code: "not_found" }, headers);

  const body = await readObject(request);
  if (!body) return fail({ code: "invalid_input" }, headers);

  const ip = clientIp(request);
  const keys = ip ? [`ip:${ip}`] : [];
  if (typeof body.email === "string" && body.email.trim()) keys.push(`email:${body.email.trim().toLowerCase()}`);
  let minutes: number | null;
  try {
    minutes = await limit(deps.hit, keys, ACTION, MAX_PER_HOUR, WINDOW_SECONDS, deps.now());
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
  if (minutes !== null) return fail({ code: "rate_limited", minutes }, headers);

  if (typeof body.website === "string" && body.website.trim() !== "") return ok({}, headers);

  const result = newsletterSchema.safeParse(body);
  if (!result.success) {
    const field = String(result.error.issues[0]?.path[0] ?? "");
    return fail({ code: "invalid_input", ...(field ? { field } : {}) }, headers);
  }
  const { email, source } = result.data;

  const token = deps.newToken();
  let mustSend: boolean;
  try {
    mustSend = await deps.subscribe(email, source, await tokenHash(token));
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
  if (mustSend) await deps.send(confirmMail(email, `${siteOrigin(origin, deps.origins)}${newsletterPaths.confirm}${token}`));
  return ok({}, headers);
}

export function confirmMail(to: string, url: string): Mail {
  const { text, html } = render({
    paragraphs: [mailText("newsletter.confirm")],
    button: { label: mailText("newsletter.confirm", "button"), url },
    footer: [mailText("footer.what"), mailText("footer.who"), mailText("footer.notYou")],
  });
  return {
    kind: "newsletter.confirm",
    to,
    subject: mailText("newsletter.confirm", "subject"),
    text,
    html,
    subjectTable: "newsletter_subscriptions",
  };
}
