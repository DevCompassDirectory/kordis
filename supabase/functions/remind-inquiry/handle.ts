// remind-inquiry: Herinner wie nog niet antwoordde (E15, ARCHITECTUUR 3.76). With a session, owner or
// planner. Everyone without an answer, or one person; at most once a day each. The mail goes to the
// inquiry in the app (F8): everyone who got it has an account.
import { z } from "zod";
import { ok, readObject, siteOrigin } from "../_shared/http.ts";
import { type DbResult, failFrom, type SessionDeps, sendAll, startWithSession } from "../_shared/inquiry.ts";
import { inquiryReminderMail } from "../_shared/mail/inquiryMails.ts";
import type { SendMail } from "../_shared/mail/send.ts";

export const MAX_REMINDS_PER_HOUR = 30;

export interface Reminded extends DbResult {
  recipients?: string[];
  orgName?: string;
  feedbackBy?: string;
}

export interface Deps extends SessionDeps {
  remind: (actor: string, inquiryId: string, recipientId: string | null) => Promise<Reminded>;
  send: SendMail;
}

export const schema = z.object({ inquiryId: z.string().uuid(), recipientId: z.string().uuid().optional() });

export async function handle(request: Request, deps: Deps): Promise<Response> {
  const start = await startWithSession(request, deps, "remind-inquiry", MAX_REMINDS_PER_HOUR);
  if (start instanceof Response) return start;
  const { headers, user } = start;
  const parsed = schema.safeParse((await readObject(request)) ?? {});
  if (!parsed.success) return failFrom({ code: "invalid_input" }, headers);
  const site = siteOrigin(request.headers.get("origin"), deps.origins);

  try {
    const done = await deps.remind(user.id, parsed.data.inquiryId, parsed.data.recipientId ?? null);
    if (done.code !== "ok") return failFrom(done, headers);
    const mails = (done.recipients ?? []).map((to) =>
      inquiryReminderMail(site, to, parsed.data.inquiryId, done.orgName ?? "", done.feedbackBy ?? ""));
    const mailed = await sendAll(deps.send, mails);
    return ok({ reminded: done.recipients?.length ?? 0, mailed }, headers);
  } catch {
    return failFrom(null, headers);
  }
}
