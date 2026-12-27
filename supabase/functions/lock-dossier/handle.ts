// lock-dossier: Vastleggen en bevestiging versturen (E8 4, DATABASE 6.3 and 7.1, DOSSIER 10.5, ARCHITECTUUR
// 3.72). With a session only; owner or planner. Three parts, because a pdf cannot be in a transaction:
// lock_dossier_as freezes the snapshot with its hash; this function makes the confirmation from that snapshot
// and stores it; attach_confirmation_as adds the document, the signature of who locks and the request for
// the zzp'er. When the second or third part fails, the dossier stays locked and calling again goes on from
// the confirmation: it never locks twice. Then the mail to the zzp'er with the link to D3.
import { z } from "zod";
import { clientIp, corsHeaders, type ErrorCode, fail, ok, readObject, siteOrigin } from "../_shared/http.ts";
import { signRequestLockedMail } from "../_shared/mail/signMails.ts";
import type { SendMail } from "../_shared/mail/send.ts";
import { confirmationFields, fileHash, fillTemplate, renderPdf } from "../_shared/pdf/confirmation.ts";
import { type RateLimitHit, limit } from "../_shared/rateLimit.ts";
import type { GetUser } from "../_shared/session.ts";
import { newToken, tokenHash } from "../_shared/token.ts";

export const MAX_LOCKS_PER_HOUR = 30;

export interface Locked {
  code: string;
  missing?: number;
  dossierId?: string;
  bookingId?: string;
  projectId?: string;
  orgId?: string;
  snapshot?: Record<string, unknown>;
  snapshotHash?: string;
  lockedBy?: string;
  lockedAt?: string;
  body?: string;
  workerName?: string;
  workerEmail?: string;
  orgName?: string;
  projectName?: string;
}

export interface Attached {
  code: string;
  documentId?: string;
  /** Null when the worker's account is deleted: no request for him, so no link to mail (step 2.18). */
  requestId?: string | null;
  workerEmail?: string | null;
}

export interface Deps {
  getUser: GetUser;
  hit: RateLimitHit;
  lock: (actor: string, dossierId: string) => Promise<Locked>;
  upload: (path: string, bytes: Uint8Array) => Promise<void>;
  attach: (actor: string, dossierId: string, path: string, hash: string, tokenHash: string, ip: string, userAgent: string | null, body: string) => Promise<Attached>;
  send: SendMail;
  origins: string[];
  now: () => Date;
  newToken?: () => string;
}

const schema = z.object({ dossierId: z.string().uuid() });

// What lock_dossier_as says when locking cannot happen yet, as the page knows it.
const refused: Record<string, { code: ErrorCode; reason?: string }> = {
  not_found: { code: "not_found" },
  forbidden: { code: "not_found" },
  conflict: { code: "conflict" },
  locked: { code: "locked" },
  incomplete: { code: "conflict", reason: "incomplete" },
  decision_required: { code: "conflict", reason: "decision_required" },
  note_required: { code: "conflict", reason: "note_required" },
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
    const minutes = await limit(deps.hit, [`user:${user.id}`], "lock-dossier", MAX_LOCKS_PER_HOUR, 3600, deps.now());
    if (minutes !== null) return fail({ code: "rate_limited", minutes }, headers);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }

  const parsed = schema.safeParse((await readObject(request)) ?? {});
  if (!parsed.success) return fail({ code: "invalid_input", field: "dossierId" }, headers);
  const dossierId = parsed.data.dossierId;

  let locked: Locked;
  try {
    locked = await deps.lock(user.id, dossierId);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
  if (locked.code !== "ok" && locked.code !== "resume") {
    return fail(refused[locked.code] ?? { code: "unavailable" }, headers);
  }

  // From here the dossier is locked. A failure says the confirmation is not ready, and calling again goes on.
  const pending = { code: "unavailable" as const, reason: "pending" };
  const token = (deps.newToken ?? newToken)();
  let attached: Attached;
  try {
    const { fields, conditions } = confirmationFields(locked.snapshot ?? {}, {
      lockedBy: locked.lockedBy ?? "",
      lockedAt: locked.lockedAt ?? "",
      snapshotHash: locked.snapshotHash ?? "",
    });
    const markdown = fillTemplate(locked.body ?? "", fields, conditions);
    const title = (markdown.split("\n")[0] ?? "").replace(/^#+ /, "");
    const bytes = await renderPdf(markdown, title, new Date(locked.lockedAt ?? deps.now()));
    const hash = await fileHash(bytes);
    const path = `${locked.orgId}/${locked.bookingId}/opdrachtbevestiging-${dossierId}.pdf`;
    await deps.upload(path, bytes);
    attached = await deps.attach(user.id, dossierId, path, hash, await tokenHash(token), clientIp(request) ?? "0.0.0.0", request.headers.get("user-agent"), markdown);
  } catch (error) {
    // Only the message, never the snapshot: so a template field that is missing shows in the log (27-12).
    console.error("lock-dossier: confirmation not made:", error instanceof Error ? error.message : "unknown");
    return fail(pending, headers);
  }
  if (attached.code === "locked") return fail({ code: "locked" }, headers);
  if (attached.code !== "ok") return fail(pending, headers);

  let mailed = false;
  const to = attached.requestId === null ? null : (attached.workerEmail ?? locked.workerEmail);
  if (to) {
    const mail = signRequestLockedMail(siteOrigin(origin, deps.origins), to, token, locked.orgName ?? "", locked.projectName ?? "");
    mailed = await deps.send(mail).then((r) => r.sent, () => false);
  }
  return ok({ dossierId, bookingId: locked.bookingId, projectId: locked.projectId, documentId: attached.documentId, mailed }, headers);
}
