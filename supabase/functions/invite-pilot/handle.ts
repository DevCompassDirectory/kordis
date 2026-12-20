// invite-pilot: we invite a pilot company (D1, DATABASE 12, ARCHITECTUUR 3.41 and 3.47). Only we: with
// the key with all rights (scripts/invite-pilot.mjs on our own computer), or from the admin with the
// session of an admin of Kordis who passed the code (aal2). Anyone else gets not_found. Gives the link
// back, so it can be sent by hand as well.
import { z } from "zod";
import { isServiceCall } from "../_shared/admin.ts";
import { corsHeaders, fail, ok, readObject } from "../_shared/http.ts";
import { invitePaths, pilotInviteMail } from "../_shared/mail/inviteMails.ts";
import type { SendMail } from "../_shared/mail/send.ts";
import { type GetUser, sessionAal } from "../_shared/session.ts";
import { newToken, tokenHash } from "../_shared/token.ts";

type Created = { token_id: string | null; expires_at: string | null };

export interface Deps {
  serviceKey: string;
  createInvite: (email: string, tokenHash: string) => Promise<Created>;
  /** From the admin: checks the flag again and writes the log (admin_pilot_invite). */
  createAdminInvite: (actor: string, email: string, tokenHash: string) => Promise<Created>;
  getUser: GetUser;
  origins: string[];
  send: SendMail;
  /** The site the link points to: the first of SITE_ORIGINS. */
  site: string;
  newToken?: () => string;
}

const schema = z.object({ email: z.string().trim().toLowerCase().email().max(254) });

export async function handle(request: Request, deps: Deps): Promise<Response> {
  const headers = corsHeaders(request.headers.get("origin"), deps.origins);
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (request.method !== "POST") return fail({ code: "not_found" }, headers);
  const authorization = request.headers.get("authorization");
  let actor: string | null = null;
  if (!isServiceCall(authorization, deps.serviceKey)) {
    let user;
    try {
      user = await deps.getUser(authorization);
    } catch {
      return fail({ code: "unavailable" }, headers);
    }
    if (!user || sessionAal(authorization) !== "aal2") return fail({ code: "not_found" }, headers);
    actor = user.id;
  }
  const parsed = schema.safeParse((await readObject(request)) ?? {});
  if (!parsed.success) return fail({ code: "invalid_input", field: "email" }, headers);
  const { email } = parsed.data;

  const token = (deps.newToken ?? newToken)();
  let created;
  try {
    const hash = await tokenHash(token);
    created = actor ? await deps.createAdminInvite(actor, email, hash) : await deps.createInvite(email, hash);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
  // From the admin no token means: not an admin of Kordis.
  if (!created.token_id) return fail({ code: actor ? "not_found" : "unavailable" }, headers);

  const result = await deps.send(pilotInviteMail(deps.site, email, token)).catch(() => ({ sent: false }));
  return ok({ link: `${deps.site}${invitePaths.invite}${token}`, expiresAt: created.expires_at, mailSent: result.sent }, headers);
}
