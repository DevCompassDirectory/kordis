// close-inquiry: Uitvraag sluiten and Uitvraag intrekken (E15, DATABASE 5.10 and 12, ARCHITECTUUR 3.76).
// With a session, owner or planner. Closing gives everyone without an outcome Dit keer niet; withdrawing
// lets the whole inquiry lapse. Either way every person gets a message, and the held days are free again.
import { z } from "zod";
import { ok, readObject, siteOrigin } from "../_shared/http.ts";
import { type DbResult, failFrom, type SessionDeps, sendAll, startWithSession } from "../_shared/inquiry.ts";
import { inquiryCancelledMail, inquiryClosedMail } from "../_shared/mail/inquiryMails.ts";
import type { SendMail } from "../_shared/mail/send.ts";

export const MAX_CLOSES_PER_HOUR = 30;

export interface Closed extends DbResult {
  state?: "closed" | "cancelled";
  orgName?: string;
  inquiryId?: string;
  recipients?: string[];
}

export interface Deps extends SessionDeps {
  close: (actor: string, inquiryId: string, action: "close" | "cancel") => Promise<Closed>;
  send: SendMail;
}

export const schema = z.object({ inquiryId: z.string().uuid(), action: z.enum(["close", "cancel"]) });

export async function handle(request: Request, deps: Deps): Promise<Response> {
  const start = await startWithSession(request, deps, "close-inquiry", MAX_CLOSES_PER_HOUR);
  if (start instanceof Response) return start;
  const { headers, user } = start;
  const parsed = schema.safeParse((await readObject(request)) ?? {});
  if (!parsed.success) return failFrom({ code: "invalid_input" }, headers);
  const site = siteOrigin(request.headers.get("origin"), deps.origins);

  try {
    const done = await deps.close(user.id, parsed.data.inquiryId, parsed.data.action);
    if (done.code !== "ok") return failFrom(done, headers);
    const orgName = done.orgName ?? "";
    const mails = (done.recipients ?? []).map((to) =>
      done.state === "cancelled" ? inquiryCancelledMail(to, orgName) : inquiryClosedMail(site, to, parsed.data.inquiryId, orgName));
    const mailed = await sendAll(deps.send, mails);
    return ok({ state: done.state ?? null, mailed }, headers);
  } catch {
    return failFrom(null, headers);
  }
}
