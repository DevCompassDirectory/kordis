// remove-ask-recipient: Verwijderen uit de uitvraag in Uitvragen (J16, U.9, DATABASE 16.9). With a session. His open
// answers lapse, his link stops and he no longer reads the inquiry; while he stands on a place it is refused with the
// reason placed (remove_ask_recipient_as, 0120).
// He gets mail.ask.removed and the notification.
import { z } from "zod";
import { ok, readObject } from "../_shared/http.ts";
import { type DbResult, failFrom, type SessionDeps, sendAll, startWithSession } from "../_shared/inquiry.ts";
import { askRemovedMail } from "../_shared/mail/askMails.ts";
import type { SendMail } from "../_shared/mail/send.ts";

export const MAX_REMOVES_PER_HOUR = 120;

export interface Removed extends DbResult {
  jobs?: number;
  email?: string | null;
  orgName?: string;
  projectName?: string;
}

export interface Deps extends SessionDeps {
  remove: (actor: string, recipientId: string) => Promise<Removed>;
  send: SendMail;
}

export const schema = z.object({ recipientId: z.string().uuid() });

export async function handle(request: Request, deps: Deps): Promise<Response> {
  const start = await startWithSession(request, deps, "remove-ask-recipient", MAX_REMOVES_PER_HOUR);
  if (start instanceof Response) return start;
  const { headers, user } = start;
  const parsed = schema.safeParse((await readObject(request)) ?? {});
  if (!parsed.success) return failFrom({ code: "invalid_input", field: "recipientId" }, headers);

  try {
    const done = await deps.remove(user.id, parsed.data.recipientId);
    if (done.code !== "ok") return failFrom(done, headers);
    const mailed = done.email ? await sendAll(deps.send, [askRemovedMail(done.email, done.orgName ?? "", done.projectName ?? "")]) : 0;
    return ok({ jobs: done.jobs ?? 0, mailed }, headers);
  } catch {
    return failFrom(null, headers);
  }
}
