// update-ask-recipient: Aanpassen in Uitvragen (J16, U.9, DATABASE 16.9). With a session. Which shifts of a sent
// inquiry one zzp'er is asked: an answer on a shift that goes lapses, a shift that comes is asked, his other answers
// stay. The database checks who may and refuses a shift he has a job on (update_ask_recipient_as). A shift that comes
// gets mail.ask.changed with only the new shifts; a shift that only goes gets the notification alone. Opnieuw vragen
// (again) asks a shift again where he said Kan niet or his yes went: mail.ask.again with those shifts. A new date for
// the answer (feedbackBy) holds for the whole inquiry.
import { z } from "zod";
import { ok, readObject, siteOrigin } from "../_shared/http.ts";
import { type DbResult, failFrom, type SessionDeps, sendAll, startWithSession } from "../_shared/inquiry.ts";
import { askAgainMail, askChangedMail } from "../_shared/mail/askMails.ts";
import type { ShiftLine } from "../_shared/mail/planningMails.ts";
import type { SendMail } from "../_shared/mail/send.ts";

export const MAX_EDITS_PER_HOUR = 120;

export interface Updated extends DbResult {
  changed?: boolean;
  inquiryId?: string;
  added?: number;
  removed?: number;
  addedLines?: ShiftLine[];
  again?: number;
  againLines?: ShiftLine[];
  email?: string | null;
  orgName?: string;
  projectName?: string;
  feedbackBy?: string;
}

export interface Deps extends SessionDeps {
  update: (actor: string, recipientId: string, items: string[], again: string[], feedbackBy: string | null) => Promise<Updated>;
  send: SendMail;
}

export const schema = z.object({
  recipientId: z.string().uuid(),
  items: z.array(z.string().uuid()).min(1).max(500),
  again: z.array(z.string().uuid()).max(500).default([]),
  feedbackBy: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullish(),
});

export async function handle(request: Request, deps: Deps): Promise<Response> {
  const start = await startWithSession(request, deps, "update-ask-recipient", MAX_EDITS_PER_HOUR);
  if (start instanceof Response) return start;
  const { headers, user } = start;
  const parsed = schema.safeParse((await readObject(request)) ?? {});
  if (!parsed.success) {
    const at = parsed.error.issues[0]?.path[0];
    const field = at === "items" || at === "again" ? at : at === "feedbackBy" ? "deadline" : "recipientId";
    return failFrom({ code: "invalid_input", field }, headers);
  }
  const site = siteOrigin(request.headers.get("origin"), deps.origins);

  try {
    const { recipientId, items, again, feedbackBy } = parsed.data;
    const done = await deps.update(user.id, recipientId, items, again, feedbackBy ?? null);
    if (done.code !== "ok") return failFrom(done, headers);
    const to = done.changed && done.email && done.inquiryId ? { email: done.email, inquiryId: done.inquiryId } : null;
    const names = [done.orgName ?? "", done.projectName ?? "", done.feedbackBy ?? ""] as const;
    const mails = to
      ? [
          (done.added ?? 0) > 0 ? askChangedMail(site, to.email, to.inquiryId, ...names, done.addedLines ?? []) : null,
          (done.again ?? 0) > 0 ? askAgainMail(site, to.email, to.inquiryId, ...names, done.againLines ?? []) : null,
        ].filter((m) => m !== null)
      : [];
    const mailed = mails.length > 0 ? await sendAll(deps.send, mails) : 0;
    return ok({ changed: done.changed === true, added: done.added ?? 0, removed: done.removed ?? 0, again: done.again ?? 0, mailed }, headers);
  } catch {
    return failFrom(null, headers);
  }
}
