// add-ask-recipients: Mensen erbij vragen in Uitvragen (J16, U.9, DATABASE 16.9). With a session. People get a sent
// inquiry for the shifts given, as at Versturen: each his own link to D4 with mail.ask.new and only his shifts. Who is
// already asked is refused; who has a job on the project is passed (add_ask_recipients_as). Someone taken out earlier
// is asked again, with a new link.
import { z } from "zod";
import { ok, readObject, siteOrigin } from "../_shared/http.ts";
import { type DbResult, failFrom, type SessionDeps, sendAll, startWithSession } from "../_shared/inquiry.ts";
import { askNewMail } from "../_shared/mail/askMails.ts";
import type { SendMail } from "../_shared/mail/send.ts";
import { newToken, tokenHash } from "../_shared/token.ts";
import type { RecipientLines } from "../send-ask/handle.ts";

export const MAX_ADDS_PER_HOUR = 30;

export interface Added extends DbResult {
  orgName?: string;
  senderName?: string;
  feedbackBy?: string;
  recipients?: Array<{ recipientId: string; connectionId: string; email: string | null }>;
  passed?: Array<{ connectionId: string; reason: string }>;
}

export interface Deps extends SessionDeps {
  add: (actor: string, inquiryId: string, people: Array<{ connectionId: string; items: string[] }>, tokens: Record<string, string>) => Promise<Added>;
  recipientLines: (inquiryId: string) => Promise<RecipientLines[]>;
  send: SendMail;
  newToken?: () => string;
}

export const schema = z.object({
  inquiryId: z.string().uuid(),
  people: z.array(z.object({
    connectionId: z.string().uuid(),
    items: z.array(z.string().uuid()).min(1).max(500),
  })).min(1).max(100),
});

export async function handle(request: Request, deps: Deps): Promise<Response> {
  const start = await startWithSession(request, deps, "add-ask-recipients", MAX_ADDS_PER_HOUR);
  if (start instanceof Response) return start;
  const { headers, user } = start;
  const parsed = schema.safeParse((await readObject(request)) ?? {});
  if (!parsed.success) {
    const path = parsed.error.issues[0]?.path ?? [];
    const field = path[0] === "inquiryId" ? "inquiryId" : path.includes("items") ? "items" : "who";
    return failFrom({ code: "invalid_input", field }, headers);
  }
  const site = siteOrigin(request.headers.get("origin"), deps.origins);
  const { inquiryId, people } = parsed.data;

  try {
    const links = new Map<string, string>();
    const hashes: Record<string, string> = {};
    for (const p of people) {
      if (links.has(p.connectionId)) continue;
      const link = (deps.newToken ?? newToken)();
      links.set(p.connectionId, link);
      hashes[p.connectionId] = await tokenHash(link);
    }
    const done = await deps.add(user.id, inquiryId, people, hashes);
    if (done.code !== "ok") return failFrom(done, headers);

    const asked = done.recipients ?? [];
    const lines = asked.length > 0 ? await deps.recipientLines(inquiryId).catch(() => [] as RecipientLines[]) : [];
    const byRecipient = new Map(lines.map((l) => [l.recipient_id, l]));
    const mails = asked.flatMap((r) => {
      const link = links.get(r.connectionId);
      const mine = byRecipient.get(r.recipientId);
      if (!link || !mine || !r.email) return [];
      return [askNewMail(site, r.email, link, {
        name: done.senderName ?? "", orgName: done.orgName ?? "", projectName: mine.project_name,
        from: mine.first_day, to: mine.last_day, date: done.feedbackBy ?? "", shifts: mine.shifts,
      })];
    });
    const mailed = await sendAll(deps.send, mails);
    return ok({ added: asked.length, passed: (done.passed ?? []).map((p) => p.connectionId), mailed }, headers);
  } catch {
    return failFrom(null, headers);
  }
}
