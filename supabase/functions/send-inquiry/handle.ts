// send-inquiry: Uitvraag versturen (E14 5, DATABASE 5.10 and 12, ARCHITECTUUR 3.76). With a session. The
// database names the people that get a link; each gets his own token, and then send_inquiry_as checks the
// lines, the people and the date, and sends. Each person gets a mail with his link to D4, never who else. An
// inquiry per shift (P.11) names his projects (mail.inquiry.receivedShifts); one per period counts them.
import { z } from "zod";
import { readObject, ok, siteOrigin } from "../_shared/http.ts";
import { type DbResult, failFrom, type SessionDeps, sendAll, startWithSession } from "../_shared/inquiry.ts";
import { inquiryReceivedMail, inquiryReceivedShiftsMail } from "../_shared/mail/inquiryMails.ts";
import type { SendMail } from "../_shared/mail/send.ts";
import { newToken, tokenHash } from "../_shared/token.ts";

export const MAX_SENDS_PER_HOUR = 30;

export interface Sent extends DbResult {
  inquiryId?: string;
  orgName?: string;
  senderName?: string;
  feedbackBy?: string;
  perShift?: boolean;
  recipients?: Array<{ recipientId: string; email: string; projects: number; projectNames?: string[] }>;
}

export interface Deps extends SessionDeps {
  recipientIds: (actor: string, inquiryId: string) => Promise<string[]>;
  sendInquiry: (actor: string, inquiryId: string, tokens: Record<string, string>) => Promise<Sent>;
  send: SendMail;
  newToken?: () => string;
}

export const schema = z.object({ inquiryId: z.string().uuid() });

export async function handle(request: Request, deps: Deps): Promise<Response> {
  const start = await startWithSession(request, deps, "send-inquiry", MAX_SENDS_PER_HOUR);
  if (start instanceof Response) return start;
  const { headers, user } = start;
  const parsed = schema.safeParse((await readObject(request)) ?? {});
  if (!parsed.success) return failFrom({ code: "invalid_input", field: "inquiryId" }, headers);
  const site = siteOrigin(request.headers.get("origin"), deps.origins);

  try {
    const ids = await deps.recipientIds(user.id, parsed.data.inquiryId);
    const links = new Map<string, string>();
    const hashes: Record<string, string> = {};
    for (const id of ids) {
      const link = (deps.newToken ?? newToken)();
      links.set(id, link);
      hashes[id] = await tokenHash(link);
    }
    const sent = await deps.sendInquiry(user.id, parsed.data.inquiryId, hashes);
    if (sent.code !== "ok") return failFrom(sent, headers);
    const mails = (sent.recipients ?? []).flatMap((r) => {
      const link = links.get(r.recipientId);
      if (!link) return [];
      const values = { name: sent.senderName ?? "", orgName: sent.orgName ?? "", date: sent.feedbackBy ?? "" };
      return sent.perShift && (r.projectNames ?? []).length > 0
        ? [inquiryReceivedShiftsMail(site, r.email, link, { ...values, projects: r.projectNames ?? [] })]
        : [inquiryReceivedMail(site, r.email, link, { ...values, count: r.projects })];
    });
    const mailed = await sendAll(deps.send, mails);
    return ok({ inquiryId: parsed.data.inquiryId, sent: sent.recipients?.length ?? 0, mailed }, headers);
  } catch {
    return failFrom(null, headers);
  }
}
