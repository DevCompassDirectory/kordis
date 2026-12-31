// send-ask: Versturen in Uitvragen (J16 5, DATABASE 16.2, ARCHITECTUUR 3.135). With a session. One inquiry of a
// project goes to the zzp'ers and the suppliers in it: each zzp'er gets his own link to D4 with mail.ask.new and the
// shifts he is asked for, never who else got it; each supplier a crew request in the inquiry with mail.ask.supplierNew.
// The database checks who may, the lines, the people and the suppliers (send_or_merge_inquiry_as). With an open
// inquiry on the project the concept goes into it (0113, ARCHITECTUUR 3.142): who is new gets mail.ask.new with his
// link, who was asked already mail.ask.changed with only the new shifts, a supplier with more places mail.crew.requestMore.
import { z } from "zod";
import { readObject, ok, siteOrigin } from "../_shared/http.ts";
import { type DbResult, failFrom, type SessionDeps, sendAll, startWithSession } from "../_shared/inquiry.ts";
import { mailCrew } from "../_shared/crew.ts";
import type { CrewRequestMailRow } from "../_shared/mail/crewMails.ts";
import { type AskMailRow, askChangedMail, askNewMail, mailAsks } from "../_shared/mail/askMails.ts";
import type { ShiftLine } from "../_shared/mail/planningMails.ts";
import type { Mail, SendMail } from "../_shared/mail/send.ts";
import { newToken, tokenHash } from "../_shared/token.ts";

export const MAX_SENDS_PER_HOUR = 30;

export interface Sent extends DbResult {
  inquiryId?: string;
  orgName?: string;
  senderName?: string;
  feedbackBy?: string;
  /** The id the link was made for: the recipient in the concept, when he went into the open inquiry. */
  recipients?: Array<{ recipientId: string; linkKey?: string; email: string | null }>;
  /** askNames: the company asks the supplier to share the names of his crew (0133). */
  crewRequests?: Array<{ requestId: string; notificationIds?: string[]; added?: boolean; askNames?: boolean }>;
  /** Into the open inquiry of the project (0113). */
  merged?: boolean;
  projectName?: string;
  /** Who was asked already and gets only the new shifts. */
  changed?: Array<{ recipientId: string; email: string | null; addedLines?: ShiftLine[] }>;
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
  /** The mail of more places for a supplier (crew_request_mail_rows). */
  requestRows?: (ids: string[]) => Promise<CrewRequestMailRow[]>;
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

    const into = sent.inquiryId ?? inquiryId;
    const people = sent.recipients ?? [];
    const lines = people.length > 0 ? await deps.recipientLines(into).catch(() => [] as RecipientLines[]) : [];
    const byRecipient = new Map(lines.map((l) => [l.recipient_id, l]));
    const mails: Array<Mail | null> = people.flatMap((r) => {
      const link = links.get(r.linkKey ?? r.recipientId);
      const mine = byRecipient.get(r.recipientId);
      if (!link || !mine || !r.email) return [];
      return [askNewMail(site, r.email, link, {
        name: sent.senderName ?? "", orgName: sent.orgName ?? "", projectName: mine.project_name,
        from: mine.first_day, to: mine.last_day, date: sent.feedbackBy ?? "", shifts: mine.shifts,
      })];
    });
    for (const r of sent.changed ?? []) {
      if (!r.email) continue;
      mails.push(askChangedMail(site, r.email, into, sent.orgName ?? "", sent.projectName ?? "", sent.feedbackBy ?? "", r.addedLines ?? []));
    }
    let mailed = await sendAll(deps.send, mails.filter((m): m is Mail => m !== null));

    const crews = sent.crewRequests ?? [];
    const notes = crews.filter((c) => !c.added).flatMap((c) => c.notificationIds ?? []);
    const asked = new Set(crews.filter((c) => c.askNames).map((c) => c.requestId));
    const withAsk = <R extends { crew_request_id: string | null }>(rows: R[]) =>
      rows.map((r) => ({ ...r, ask_names: r.crew_request_id !== null && asked.has(r.crew_request_id) }));
    if (notes.length > 0) {
      const rows = withAsk(await deps.askRows(notes).catch(() => [] as AskMailRow[]));
      mailed += await mailAsks(rows, { send: deps.send, markMailed: deps.markMailed }, site);
    }
    const more = crews.filter((c) => c.added).flatMap((c) => c.notificationIds ?? []);
    if (more.length > 0) {
      const requestRows = deps.requestRows && ((ids: string[]) => deps.requestRows!(ids).then(withAsk));
      mailed += await mailCrew(more, { send: deps.send, requestRows, markMailed: deps.markMailed }, site).catch(() => 0);
    }
    return ok({
      inquiryId: into, merged: sent.merged === true, sent: people.length, changed: sent.changed?.length ?? 0,
      crewRequests: crews.length, mailed,
    }, headers);
  } catch {
    return failFrom(null, headers);
  }
}
