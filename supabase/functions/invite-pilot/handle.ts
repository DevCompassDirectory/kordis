// invite-pilot: we invite a pilot company (D1, DATABASE 12, ARCHITECTUUR 3.41). Only we: the call must
// carry the key with all rights, which only scripts/invite-pilot.mjs on our own computer has. Anyone
// else gets not_found. Gives the link back, so it can be sent by hand while no mail goes out.
import { z } from "zod";
import { isServiceCall } from "../_shared/admin.ts";
import { fail, ok, readObject } from "../_shared/http.ts";
import { invitePaths, pilotInviteMail } from "../_shared/mail/inviteMails.ts";
import type { SendMail } from "../_shared/mail/send.ts";
import { newToken, tokenHash } from "../_shared/token.ts";

export interface Deps {
  serviceKey: string;
  createInvite: (email: string, tokenHash: string) => Promise<{ token_id: string | null; expires_at: string | null }>;
  send: SendMail;
  /** The site the link points to: the first of SITE_ORIGINS. */
  site: string;
  newToken?: () => string;
}

const schema = z.object({ email: z.string().trim().toLowerCase().email().max(254) });

export async function handle(request: Request, deps: Deps): Promise<Response> {
  const headers: Record<string, string> = {};
  if (request.method !== "POST" || !isServiceCall(request.headers.get("authorization"), deps.serviceKey)) {
    return fail({ code: "not_found" }, headers);
  }
  const parsed = schema.safeParse((await readObject(request)) ?? {});
  if (!parsed.success) return fail({ code: "invalid_input", field: "email" }, headers);
  const { email } = parsed.data;

  const token = (deps.newToken ?? newToken)();
  let created;
  try {
    created = await deps.createInvite(email, await tokenHash(token));
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
  if (!created.token_id) return fail({ code: "unavailable" }, headers);

  const result = await deps.send(pilotInviteMail(deps.site, email, token)).catch(() => ({ sent: false }));
  return ok({ link: `${deps.site}${invitePaths.invite}${token}`, expiresAt: created.expires_at, mailSent: result.sent }, headers);
}
