// update-ask-message: Bericht en datum wijzigen in Uitvragen (J16, U.9, DATABASE 16.9). With a session. The message and
// the day to give feedback by of a sent inquiry; who has not answered yet gets a notification, no mail
// (update_ask_message_as).
import { z } from "zod";
import { ok, readObject } from "../_shared/http.ts";
import { type DbResult, failFrom, type SessionDeps, startWithSession } from "../_shared/inquiry.ts";

export const MAX_EDITS_PER_HOUR = 60;

export interface MessageUpdated extends DbResult {
  changed?: boolean;
}

export interface Deps extends SessionDeps {
  update: (actor: string, inquiryId: string, message: string | null, feedbackBy: string) => Promise<MessageUpdated>;
}

export const schema = z.object({
  inquiryId: z.string().uuid(),
  message: z.string().max(4000).nullable().default(null),
  feedbackBy: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export async function handle(request: Request, deps: Deps): Promise<Response> {
  const start = await startWithSession(request, deps, "update-ask-message", MAX_EDITS_PER_HOUR);
  if (start instanceof Response) return start;
  const { headers, user } = start;
  const parsed = schema.safeParse((await readObject(request)) ?? {});
  if (!parsed.success) {
    const first = parsed.error.issues[0]?.path[0];
    const field = first === "message" ? "message" : first === "feedbackBy" ? "deadline" : "inquiryId";
    return failFrom({ code: "invalid_input", field }, headers);
  }

  try {
    const done = await deps.update(user.id, parsed.data.inquiryId, parsed.data.message, parsed.data.feedbackBy);
    if (done.code !== "ok") return failFrom(done, headers);
    return ok({ changed: done.changed === true }, headers);
  } catch {
    return failFrom(null, headers);
  }
}
