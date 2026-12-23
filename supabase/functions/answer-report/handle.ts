// answer-report: Antwoorden on T2 (step B.6, ARCHITECTUUR 3.75). Only the admin of Kordis, with a session that
// passed the code (aal2); anyone else gets not_found. The database keeps the answer with the report and writes
// the log; then the answer goes by mail to who reported it. A report changes nothing else.
import { z } from "zod";
import { corsHeaders, fail, ok, readObject } from "../_shared/http.ts";
import { reportAnsweredMail } from "../_shared/mail/reportMails.ts";
import type { SendMail } from "../_shared/mail/send.ts";
import { type GetUser, sessionAal } from "../_shared/session.ts";

export interface Answered {
  result: "ok" | "not_found" | "invalid_input" | "already_answered";
  email?: string;
  subject?: string;
  answer?: string;
}

export interface Deps {
  getUser: GetUser;
  answer: (actor: string, reportId: string, answer: string) => Promise<Answered>;
  send: SendMail;
  origins: string[];
}

const schema = z.object({ reportId: z.string().uuid(), answer: z.string().trim().min(1).max(4000) });

export async function handle(request: Request, deps: Deps): Promise<Response> {
  const headers = corsHeaders(request.headers.get("origin"), deps.origins);
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (request.method !== "POST") return fail({ code: "not_found" }, headers);
  const authorization = request.headers.get("authorization");

  let user;
  try {
    user = await deps.getUser(authorization);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
  if (!user || sessionAal(authorization) !== "aal2") return fail({ code: "not_found" }, headers);
  const parsed = schema.safeParse((await readObject(request)) ?? {});
  if (!parsed.success) {
    const field = parsed.error.issues[0]?.path[0] === "reportId" ? "reportId" : "answer";
    return fail({ code: "invalid_input", field }, headers);
  }

  let result: Answered;
  try {
    result = await deps.answer(user.id, parsed.data.reportId, parsed.data.answer);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
  if (result.result === "invalid_input") return fail({ code: "invalid_input", field: "answer" }, headers);
  if (result.result === "already_answered") return fail({ code: "conflict" }, headers);
  if (result.result !== "ok") return fail({ code: "not_found" }, headers);

  let mailed = false;
  if (result.email) {
    const mail = reportAnsweredMail(result.email, result.subject ?? "", result.answer ?? parsed.data.answer);
    mailed = await deps.send(mail).then((r) => r.sent, () => false);
  }
  return ok({ mailed }, headers);
}
