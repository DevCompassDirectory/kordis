// send-ask: Versturen in Uitvragen (J16 5, DATABASE 16.2, ARCHITECTUUR 3.135). With a session. One inquiry of a
// project goes to the zzp'ers and the suppliers in it: each zzp'er gets his own link to D4 with mail.ask.new and the
// shifts he is asked for, never who else got it; each supplier a crew request in the inquiry with mail.ask.supplierNew.
// The database checks who may, the lines, the people and the suppliers (send_project_inquiry_as).
import { z } from "zod";
import { readObject, ok, siteOrigin } from "../_shared/http.ts";
import { type DbResult, failFrom, type SessionDeps, sendAll, startWithSession } from "../_shared/inquiry.ts";
import { type AskMailRow, askNewMail, mailAsks } from "../_shared/mail/askMails.ts";
import type { ShiftLine } from "../_shared/mail/planningMails.ts";
import type { SendMail } from "../_shared/mail/send.ts";
import { newToken, tokenHash } from "../_shared/token.ts";

export const MAX_SENDS_PER_HOUR = 30;

export interface Sent extends DbResult {
  inquiryId?: string;
  orgName?: string;
  senderName?: string;
  feedbackBy?: string;
  recipients?: Array<{ recipientId: string; email: string }>;
  crewRequests?: Array<{ requestId: string; notificationIds?: string[] }>;
}

/** What ask_recipient_lines (0103) gives per person. */
export interface RecipientLines {
  recipient_id: string;
  project_name: string;
  first_day: string;
  last_day: string;
  shifts: ShiftLine[];
}

export interface Deps extends SessionDeps {
  recipientIds: (actor: string, inquiryId: string) => Promise<string[]>;
  sendAsk: (actor: string, inquiryId: string, tokens: Record<string, string>) => Promise<Sent>;
  recipientLines: (inquiryId: string) => Promise<RecipientLines[]>;
  askRows: (ids: string[]) => Promise<AskMailRow[]>;
  markMailed?: (id: string) => Promise<void>;
  send: SendMail;
  newToken?: () => string;
}

export const schema = z.object({ inquiryId: z.string().uuid() });

export async function handle(request: Request, deps: Deps): Promise<Response> {
  const start = await startWithSession(request, deps, "send-ask", MAX_SENDS_PER_HOUR);
  if (start instanceof Response) return start;
  const { headers, user } = start;
  const parsed = schema.safeParse((await readObject(request)) ?? {});
  if (!parsed.success) return failFrom({ code: "invalid_input", field: "inquiryId" }, headers);
  const site = siteOrigin(request.headers.get("origin"), deps.origins);
  const inquiryId = parsed.data.inquiryId;

  try {
    const ids = await deps.recipientIds(user.id, inquiryId);
    const links = new Map<string, string>();
    const hashes: Record<string, string> = {};
    for (const id of ids) {
      const link = (deps.newToken ?? newToken)();
      links.set(id, link);
      hashes[id] = await tokenHash(link);
    }
    const sent = await deps.sendAsk(user.id, inquiryId, hashes);
    if (sent.code !== "ok") return failFrom(sent, headers);

    const people = sent.recipients ?? [];
    const lines = people.length > 0 ? await deps.recipientLines(inquiryId).catch(() => [] as RecipientLines[]) : [];
    const byRecipient = new Map(lines.map((l) => [l.recipient_id, l]));
    const mails = people.flatMap((r) => {
      const link = links.get(r.recipientId);
      const mine = byRecipient.get(r.recipientId);
      if (!link || !mine) return [];
      return [askNewMail(site, r.email, link, {
        name: sent.senderName ?? "", orgName: sent.orgName ?? "", projectName: mine.project_name,
        from: mine.first_day, to: mine.last_day, date: sent.feedbackBy ?? "", shifts: mine.shifts,
      })];
    });
    let mailed = await sendAll(deps.send, mails);

    const notes = (sent.crewRequests ?? []).flatMap((c) => c.notificationIds ?? []);
    if (notes.length > 0) {
      const rows = await deps.askRows(notes).catch(() => [] as AskMailRow[]);
      mailed += await mailAsks(rows, { send: deps.send, markMailed: deps.markMailed }, site);
    }
    return ok({ inquiryId, sent: people.length, crewRequests: sent.crewRequests?.length ?? 0, mailed }, headers);
  } catch {
    return failFrom(null, headers);
  }
}
