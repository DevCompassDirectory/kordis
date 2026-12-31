// request-signature: Document toevoegen (E4.2 4, DATABASE 7.1, ARCHITECTUUR 3.74). With a session; whoever
// manages the people on the project. The browser put the pdf in the bucket documents under the company; this
// function reads it back and computes the hash itself, so the hash that is signed is never the browser's.
// To read it only adds the document. To sign, a request per person who accepted the job (with the role, when it is for one),
// each with a link and a mail. Whoever accepts later gets his through respond-to-booking.
import { z } from "zod";
import { corsHeaders, type ErrorCode, fail, ok, readObject, siteOrigin } from "../_shared/http.ts";
import { signRequestMail } from "../_shared/mail/signMails.ts";
import type { SendMail } from "../_shared/mail/send.ts";
import { type RateLimitHit, limit } from "../_shared/rateLimit.ts";
import type { GetUser } from "../_shared/session.ts";
import { newToken, tokenHash } from "../_shared/token.ts";

export interface Added {
  code: string;
  field?: string;
  documentId?: string;
  requests?: Array<{ requestId: string; email: string; name: string }>;
  orgName?: string;
  title?: string;
}

export interface Issued {
  code: string;
  email?: string;
}

export interface Deps {
  getUser: GetUser;
  hit: RateLimitHit;
  download: (path: string) => Promise<Uint8Array>;
  add: (actor: string, projectId: string, title: string, path: string, hash: string, sign: boolean, role: string | null) => Promise<Added>;
  issue: (actor: string, requestId: string, tokenHash: string) => Promise<Issued>;
  send: SendMail;
  origins: string[];
  now: () => Date;
  newToken?: () => string;
}

const schema = z.object({
  projectId: z.string().uuid(),
  title: z.string().trim().min(1).max(200),
  path: z.string().min(1).max(400),
  sign: z.boolean(),
  // Only for who has this role on the project; without it, for everyone.
  role: z.string().uuid().nullish(),
});

const refused: Record<string, ErrorCode> = { not_found: "not_found", conflict: "conflict", invalid_input: "invalid_input" };

async function sha256(bytes: Uint8Array): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new Uint8Array(bytes));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

const isPdf = (bytes: Uint8Array) => bytes.length > 4 && String.fromCharCode(...bytes.slice(0, 5)) === "%PDF-";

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
    const minutes = await limit(deps.hit, [`user:${user.id}`], "request-signature", 30, 3600, deps.now());
    if (minutes !== null) return fail({ code: "rate_limited", minutes }, headers);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
  const parsed = schema.safeParse((await readObject(request)) ?? {});
  if (!parsed.success) {
    const field = parsed.error.issues[0]?.path[0];
    return fail({ code: "invalid_input", field: field === "title" ? "name" : field === "role" ? "role" : "file" }, headers);
  }
  const { projectId, title, path, sign, role } = parsed.data;

  let bytes: Uint8Array;
  try {
    bytes = await deps.download(path);
  } catch {
    return fail({ code: "invalid_input", field: "file" }, headers);
  }
  if (!isPdf(bytes)) return fail({ code: "invalid_input", field: "file" }, headers);

  let added: Added;
  try {
    added = await deps.add(user.id, projectId, title, path, await sha256(bytes), sign, role ?? null);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
  if (added.code !== "ok") {
    const code = refused[added.code] ?? "unavailable";
    return fail(code === "invalid_input" ? { code, field: added.field ?? "file" } : { code }, headers);
  }

  // A link and a mail per person. A mail that does not arrive leaves the request: Herinner sends a new link.
  let mailed = 0;
  const site = siteOrigin(origin, deps.origins);
  for (const r of added.requests ?? []) {
    try {
      const token = (deps.newToken ?? newToken)();
      const issued = await deps.issue(user.id, r.requestId, await tokenHash(token));
      if (issued.code !== "ok") continue;
      const sent = await deps.send(signRequestMail(site, r.email, token, added.orgName ?? "", added.title ?? title)).then((x) => x.sent, () => false);
      if (sent) mailed += 1;
    } catch {
      // the request stands; it can be reminded
    }
  }
  return ok({ documentId: added.documentId, requested: added.requests?.length ?? 0, mailed }, headers);
}
