// request-agreement-signature: Klaarzetten om te tekenen (E12 4, DATABASE 7.1, ARCHITECTUUR 3.73). With a
// session; the company side of the relation. Two parts, as with locking: the database says what the pdf
// needs, this function makes the standing agreement from the template, and the database adds the document
// with a request for both and the link for the zzp'er. Then the mail with that link.
import { z } from "zod";
import { corsHeaders, type ErrorCode, fail, ok, readObject, siteOrigin } from "../_shared/http.ts";
import { signRequestMail } from "../_shared/mail/signMails.ts";
import type { SendMail } from "../_shared/mail/send.ts";
import { type AgreementPrep, agreementFields, fileHash, fillTemplate, renderPdf } from "../_shared/pdf/confirmation.ts";
import { type RateLimitHit, limit } from "../_shared/rateLimit.ts";
import type { GetUser } from "../_shared/session.ts";
import { newToken, tokenHash } from "../_shared/token.ts";

export interface Prepared extends Partial<AgreementPrep> {
  code: string;
  agreementId?: string;
  orgId?: string;
  body?: string;
}

export interface Attached {
  code: string;
  documentId?: string;
  workerEmail?: string;
  orgName?: string;
  title?: string;
}

export interface Deps {
  getUser: GetUser;
  hit: RateLimitHit;
  prepare: (actor: string, agreementId: string) => Promise<Prepared>;
  upload: (path: string, bytes: Uint8Array) => Promise<void>;
  attach: (actor: string, agreementId: string, path: string, hash: string, body: string, tokenHash: string) => Promise<Attached>;
  send: SendMail;
  origins: string[];
  now: () => Date;
  newToken?: () => string;
}

const schema = z.object({ agreementId: z.string().uuid() });
const refused: Record<string, { code: ErrorCode; reason?: string }> = {
  not_found: { code: "not_found" },
  conflict: { code: "conflict" },
  locked: { code: "locked" },
  unavailable: { code: "unavailable", reason: "template" },
};

export async function handle(request: Request, deps: Deps): Promise<Response> {
  const origin = request.headers.get("origin");
  const headers = corsHeaders(origin, deps.origins);
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (request.method !== "POST") return fail({ code: "not_found" }, headers);

  let user;
  try {
    user = await deps.getUser(request.headers.get("authorization"));
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
  if (!user) return fail({ code: "not_found" }, headers);
  try {
    const minutes = await limit(deps.hit, [`user:${user.id}`], "request-agreement-signature", 30, 3600, deps.now());
    if (minutes !== null) return fail({ code: "rate_limited", minutes }, headers);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
  const parsed = schema.safeParse((await readObject(request)) ?? {});
  if (!parsed.success) return fail({ code: "invalid_input", field: "agreementId" }, headers);
  const agreementId = parsed.data.agreementId;

  let attached: Attached;
  const token = (deps.newToken ?? newToken)();
  try {
    const prep = await deps.prepare(user.id, agreementId);
    if (prep.code !== "ok") return fail(refused[prep.code] ?? { code: "unavailable" }, headers);
    const markdown = fillTemplate(prep.body ?? "", agreementFields(prep as AgreementPrep), {});
    const at = deps.now();
    const bytes = await renderPdf(markdown, (markdown.split("\n")[0] ?? "").replace(/^#+ /, ""), at);
    const path = `${prep.orgId}/vaste-afspraak-${agreementId}-${at.getTime()}.pdf`;
    await deps.upload(path, bytes);
    attached = await deps.attach(user.id, agreementId, path, await fileHash(bytes), markdown, await tokenHash(token));
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
  if (attached.code !== "ok") return fail(refused[attached.code] ?? { code: "unavailable" }, headers);

  let mailed = false;
  if (attached.workerEmail) {
    const mail = signRequestMail(siteOrigin(origin, deps.origins), attached.workerEmail, token, attached.orgName ?? "", attached.title ?? "");
    mailed = await deps.send(mail).then((r) => r.sent, () => false);
  }
  return ok({ documentId: attached.documentId, mailed }, headers);
}
