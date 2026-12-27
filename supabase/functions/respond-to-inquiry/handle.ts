// respond-to-inquiry: Antwoord versturen (F8, D4 4, DATABASE 5.10 and 12, ARCHITECTUUR 3.76). Only with a
// session, with the account the inquiry went to (19-12). Per line yes, partly with days, or no, with a
// remark and the agreement that holds or other terms. The company hears it, by mail at most once a day,
// with how many answers came in and never what they are. Per shift or day (P.11) a line is yes or no, and the
// agreement, the proposal and the remark are the same on every line of a project; the database refuses others.
// In an inquiry of a project (U.2) a line is yes, no or other times, and the company hears about answers once a day
// from the daily run (ask_answer_mails): the database gives no mailTo then.
import { z } from "zod";
import { ok, readObject, siteOrigin } from "../_shared/http.ts";
import { type DbResult, failFrom, type SessionDeps, sendAll, startWithSession } from "../_shared/inquiry.ts";
import { inquiryAnswersMail } from "../_shared/mail/inquiryMails.ts";
import type { SendMail } from "../_shared/mail/send.ts";

export const MAX_ANSWERS_PER_HOUR = 60;

export interface Responded extends DbResult {
  validUntil?: string;
  mailTo?: string[];
  fresh?: number;
  title?: string;
}

/** The check at the end of the answer (0070): one project, one agreement and one proposal (DATABASE 15.9). */
export const SAME_TERMS = "one project, one agreement and one proposal";

/**
 * The error of PostgREST when that check stops the answer at commit (check_violation, 23514): the person
 * chose a second agreement or proposal on one project. Anything else stays an error.
 */
export function refusedTerms(body: unknown): Responded | null {
  const error = body && typeof body === "object" ? (body as { code?: unknown; message?: unknown }) : {};
  return error.code === "23514" && error.message === SAME_TERMS ? { code: "invalid_input", field: "agreement" } : null;
}

export interface Deps extends SessionDeps {
  respond: (actor: string, inquiryId: string, answers: unknown[]) => Promise<Responded>;
  send: SendMail;
}

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
export const schema = z.object({
  inquiryId: z.string().uuid(),
  answers: z.array(z.object({
    itemId: z.string().uuid(),
    answer: z.enum(["yes", "partly", "no", "times"]),
    days: z.array(day).max(366).optional(),
    note: z.string().trim().max(2000).optional(),
    agreementId: z.string().uuid().optional(),
    terms: z.record(z.string(), z.unknown()).optional(),
    termsNote: z.string().trim().max(2000).optional(),
    /** Ja met andere tijden in an inquiry of a project (J16, D4): his own start and end, a moment with a time zone. */
    startsAt: z.string().datetime({ offset: true }).optional(),
    endsAt: z.string().datetime({ offset: true }).optional(),
  }).refine((a) => (a.answer === "times") === (a.startsAt !== undefined && a.endsAt !== undefined), { path: ["startsAt"] }))
    .min(1).max(500),
});

/** An inquiry per shift has up to 500 lines, each with the remark and the terms of its project (P.11). */
export const MAX_BODY = 2_500_000;

export async function handle(request: Request, deps: Deps): Promise<Response> {
  const start = await startWithSession(request, deps, "respond-to-inquiry", MAX_ANSWERS_PER_HOUR);
  if (start instanceof Response) return start;
  const { headers, user } = start;
  const parsed = schema.safeParse((await readObject(request, MAX_BODY)) ?? {});
  if (!parsed.success) return failFrom({ code: "invalid_input", field: "answers" }, headers);
  const site = siteOrigin(request.headers.get("origin"), deps.origins);

  try {
    const result = await deps.respond(user.id, parsed.data.inquiryId, parsed.data.answers);
    if (result.code !== "ok") return failFrom(result, headers);
    if ((result.fresh ?? 0) > 0) {
      const mails = (result.mailTo ?? []).map((to) => inquiryAnswersMail(site, to, parsed.data.inquiryId, result.fresh ?? 0, result.title ?? ""));
      await sendAll(deps.send, mails);
    }
    return ok({ validUntil: result.validUntil ?? null }, headers);
  } catch {
    return failFrom(null, headers);
  }
}
