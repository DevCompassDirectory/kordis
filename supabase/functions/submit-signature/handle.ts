// submit-signature: Ondertekenen and Ik teken niet (D3 4, G2 4, DATABASE 7.2, ARCHITECTUUR 3.73). With the
// token of the link and no account, or signed in with the request. The database checks the hash, writes
// the signature with its evidence and, at the last signature, makes the document signed. Then this
// function puts the evidence sheet behind the original and mails everyone who signed. Ik teken niet tells
// whoever asked; the request stays open. A signature makes no one vast (O.51): only the planner vastlegt.
import { z } from "zod";
import { clientIp, corsHeaders, type ErrorCode, fail, ok, readObject, siteOrigin } from "../_shared/http.ts";
import { asErrorCode, limitLink, linkTokenPattern } from "../_shared/linkToken.ts";
import { signDeclinedMail, signSignedMail } from "../_shared/mail/signMails.ts";
import type { SendMail } from "../_shared/mail/send.ts";
import { type Evidence, withEvidence } from "../_shared/pdf/confirmation.ts";
import type { RateLimitHit } from "../_shared/rateLimit.ts";
import type { GetUser } from "../_shared/session.ts";
import type { Storage } from "../_shared/storage.ts";
import { tokenHash } from "../_shared/token.ts";

export interface Signed {
  code: string;
  field?: string;
  reason?: string;
  complete?: boolean;
  documentId?: string;
  title?: string;
  filePath?: string;
  signedAt?: string;
  signerName?: string;
  emails?: string[];
  evidence?: Evidence[];
}

export interface Declined {
  code: string;
  reason?: string;
  title?: string;
  signerName?: string;
  emails?: string[];
}

export interface Deps {
  hit: RateLimitHit;
  getUser: GetUser;
  sign: (actor: string | null, hash: string | null, requestId: string | null, name: string, documentHash: string, ip: string, userAgent: string | null) => Promise<Signed>;
  decline: (actor: string | null, hash: string | null, requestId: string | null, reason: string) => Promise<Declined>;
  attachCopy: (documentId: string, path: string) => Promise<string>;
  storage: Pick<Storage, "upload" | "download">;
  send: SendMail;
  origins: string[];
  now: () => Date;
}

const who = z.union([
  z.object({ token: z.string().regex(linkTokenPattern) }),
  z.object({ requestId: z.string().uuid() }),
]);
const schema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("sign"), name: z.string().trim().min(2).max(200), documentHash: z.string().regex(/^[0-9a-f]{64}$/) }),
  z.object({ action: z.literal("decline"), reason: z.string().max(2000).default("") }),
]);

const reasonOf = (code: string, reason?: string) => (reason ? { code: asErrorCode(code), reason } : { code: asErrorCode(code) });

/** The signed copy at the place next to the original: the original itself stays as it was signed. */
export const signedCopyPath = (path: string) => path.replace(/\.pdf$/, "") + "-getekend.pdf";

export async function handle(request: Request, deps: Deps): Promise<Response> {
  const origin = request.headers.get("origin");
  const headers = corsHeaders(origin, deps.origins);
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (request.method !== "POST") return fail({ code: "not_found" }, headers);

  const ip = clientIp(request);
  try {
    const minutes = await limitLink(deps.hit, ip, "submit-signature", deps.now());
    if (minutes !== null) return fail({ code: "rate_limited", minutes }, headers);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }

  const body = (await readObject(request)) ?? {};
  const signer = who.safeParse(body);
  const action = schema.safeParse(body);
  if (!signer.success) return fail({ code: "token_invalid" }, headers);
  if (!action.success) {
    const field = String(action.error.issues[0]?.path[0] ?? "");
    return fail({ code: "invalid_input", field: field === "name" ? "name" : field || undefined }, headers);
  }

  // With a request, only the signed-in signer; with a token, whoever holds the link.
  let actor: string | null = null;
  let hash: string | null = null;
  let requestId: string | null = null;
  if ("token" in signer.data) hash = await tokenHash(signer.data.token);
  else {
    try {
      actor = (await deps.getUser(request.headers.get("authorization")))?.id ?? null;
    } catch {
      return fail({ code: "unavailable" }, headers);
    }
    if (!actor) return fail({ code: "not_found" }, headers);
    requestId = signer.data.requestId;
  }

  const site = siteOrigin(origin, deps.origins);
  if (action.data.action === "decline") {
    let declined: Declined;
    try {
      declined = await deps.decline(actor, hash, requestId, action.data.reason.trim());
    } catch {
      return fail({ code: "unavailable" }, headers);
    }
    if (declined.code !== "ok") return fail(reasonOf(declined.code, declined.reason), headers);
    await Promise.all(
      (declined.emails ?? []).map((to) => deps.send(signDeclinedMail(site, to, declined.signerName ?? "", declined.title ?? "")).catch(() => null)),
    );
    return ok({ declined: true }, headers);
  }

  let signed: Signed;
  try {
    signed = await deps.sign(actor, hash, requestId, action.data.name, action.data.documentHash, ip ?? "0.0.0.0", request.headers.get("user-agent"));
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
  if (signed.code !== "ok") {
    const code: ErrorCode = signed.field ? "invalid_input" : asErrorCode(signed.code);
    return fail(signed.field ? { code, field: signed.field } : signed.reason ? { code, reason: signed.reason } : { code }, headers);
  }

  // The signature stands. The copy and the mails may fail without undoing it: without the copy, saving
  // gives the original, whose signatures stand in Kordis with their evidence.
  if (signed.complete && signed.filePath && signed.documentId) {
    try {
      const original = await deps.storage.download(signed.filePath);
      const copy = await withEvidence(original, signed.evidence ?? [], new Date(signed.signedAt ?? deps.now()));
      const path = signedCopyPath(signed.filePath);
      await deps.storage.upload(path, copy);
      await deps.attachCopy(signed.documentId, path);
    } catch {
      // The document is signed; only the copy with the evidence sheet is missing for now.
    }
    await Promise.all((signed.emails ?? []).map((to) => deps.send(signSignedMail(site, to, signed.signerName ?? "", signed.title ?? "")).catch(() => null)));
  }
  return ok({ signedAt: signed.signedAt, complete: signed.complete === true }, headers);
}
