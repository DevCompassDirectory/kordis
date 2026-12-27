// update-ask-recipient: Aanpassen in Uitvragen (J16, U.9, DATABASE 16.9). With a session. Which shifts of a sent
// inquiry one zzp'er is asked: an answer on a shift that goes lapses, a shift that comes is asked, his other answers
// stay. The database checks who may and refuses a shift he has a job on (update_ask_recipient_as). A shift that comes
// gets mail.ask.changed with only the new shifts; a shift that only goes gets the notification alone.
import { z } from "zod";
import { ok, readObject, siteOrigin } from "../_shared/http.ts";
import { type DbResult, failFrom, type SessionDeps, sendAll, startWithSession } from "../_shared/inquiry.ts";
import { askChangedMail } from "../_shared/mail/askMails.ts";
import type { ShiftLine } from "../_shared/mail/planningMails.ts";
import type { SendMail } from "../_shared/mail/send.ts";

export const MAX_EDITS_PER_HOUR = 120;

export interface Updated extends DbResult {
  changed?: boolean;
  inquiryId?: string;
  added?: number;
  removed?: number;
  addedLines?: ShiftLine[];
  email?: string | null;
  orgName?: string;
  projectName?: string;
  feedbackBy?: string;
}

export interface Deps extends SessionDeps {
  update: (actor: string, recipientId: string, items: string[]) => Promise<Updated>;
  send: SendMail;
}

export const schema = z.object({
  recipientId: z.string().uuid(),
  items: z.array(z.string().uuid()).min(1).max(500),
});

export async function handle(request: Request, deps: Deps): Promise<Response> {
  const start = await startWithSession(request, deps, "update-ask-recipient", MAX_EDITS_PER_HOUR);
  if (start instanceof Response) return start;
  const { headers, user } = start;
  const parsed = schema.safeParse((await readObject(request)) ?? {});
  if (!parsed.success) {
    const field = parsed.error.issues[0]?.path[0] === "items" ? "items" : "recipientId";
    return failFrom({ code: "invalid_input", field }, headers);
  }
  const site = siteOrigin(request.headers.get("origin"), deps.origins);

  try {
    const done = await deps.update(user.id, parsed.data.recipientId, parsed.data.items);
    if (done.code !== "ok") return failFrom(done, headers);
    const mail = done.changed && (done.added ?? 0) > 0 && done.email && done.inquiryId
      ? askChangedMail(site, done.email, done.inquiryId, done.orgName ?? "", done.projectName ?? "", done.feedbackBy ?? "", done.addedLines ?? [])
      : null;
    const mailed = mail ? await sendAll(deps.send, [mail]) : 0;
    return ok({ changed: done.changed === true, added: done.added ?? 0, removed: done.removed ?? 0, mailed }, headers);
  } catch {
    return failFrom(null, headers);
  }
}
