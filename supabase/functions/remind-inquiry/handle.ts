// remind-inquiry: Herinner wie nog niet antwoordde (E15, ARCHITECTUUR 3.76). With a session, owner or
// planner. Everyone without an answer, or one person; at most once a day each. The mail goes to the
// inquiry in the app (F8): everyone who got it has an account. An inquiry of a project also reminds each supplier with
// a place he did not fill, at most once a day (mail.ask.supplierReminder).
import { z } from "zod";
import { ok, readObject, siteOrigin } from "../_shared/http.ts";
import { type DbResult, failFrom, type SessionDeps, sendAll, startWithSession } from "../_shared/inquiry.ts";
import { askReminderMail, askSupplierReminderMail } from "../_shared/mail/askMails.ts";
import { inquiryReminderMail } from "../_shared/mail/inquiryMails.ts";
import type { SendMail } from "../_shared/mail/send.ts";

export const MAX_REMINDS_PER_HOUR = 30;

export interface Reminded extends DbResult {
  recipients?: string[];
  orgName?: string;
  feedbackBy?: string;
  /** An inquiry of a project (U.3): until the last shift, with the suppliers that have a place open. */
  ask?: boolean;
  projectName?: string;
  suppliers?: Array<{ email: string; requestId: string }>;
}

export interface Deps extends SessionDeps {
  /** One zzp'er (recipientId), one supplier (requestId, J16 5), or everyone who still has to answer. */
  remind: (actor: string, inquiryId: string, recipientId: string | null, requestId?: string | null) => Promise<Reminded>;
  send: SendMail;
}

export const schema = z.object({
  inquiryId: z.string().uuid(),
  recipientId: z.string().uuid().optional(),
  requestId: z.string().uuid().optional(),
}).refine((v) => !(v.recipientId && v.requestId), { path: ["requestId"] });

export async function handle(request: Request, deps: Deps): Promise<Response> {
  const start = await startWithSession(request, deps, "remind-inquiry", MAX_REMINDS_PER_HOUR);
  if (start instanceof Response) return start;
  const { headers, user } = start;
  const parsed = schema.safeParse((await readObject(request)) ?? {});
  if (!parsed.success) return failFrom({ code: "invalid_input" }, headers);
  const site = siteOrigin(request.headers.get("origin"), deps.origins);

  try {
    const done = await deps.remind(user.id, parsed.data.inquiryId, parsed.data.recipientId ?? null, parsed.data.requestId ?? null);
    if (done.code !== "ok") return failFrom(done, headers);
    const orgName = done.orgName ?? "";
    const mails = done.ask
      ? [
        ...(done.recipients ?? []).map((to) =>
          askReminderMail(site, to, parsed.data.inquiryId, orgName, done.projectName ?? "", done.feedbackBy ?? "")),
        ...(done.suppliers ?? []).map((s) => askSupplierReminderMail(site, s.email, s.requestId, orgName, done.projectName ?? "")),
      ]
      : (done.recipients ?? []).map((to) => inquiryReminderMail(site, to, parsed.data.inquiryId, orgName, done.feedbackBy ?? ""));
    const mailed = await sendAll(deps.send, mails);
    return ok({ reminded: (done.recipients?.length ?? 0) + (done.suppliers?.length ?? 0), mailed }, headers);
  } catch {
    return failFrom(null, headers);
  }
}
