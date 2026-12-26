// The edge functions of Berichten (J4, J8, ARCHITECTUUR 3.110): start-conversation and post-conversation-message.
// Like planningHandler (planning.ts): a session, a limit per hour, the input, one write function with p_actor and the
// service role, and for a message the mails. The database decides who may and whom to mail; the rows come from
// conversation_mail_rows (0086). After every mail that went, reminder_emailed marks the notification: the gate of one
// mail an hour looks at notifications.emailed_at. A mail that fails never stops the answer.
import type { z } from "zod";
import { corsHeaders, type FunctionError, fail, ok, readObject, siteOrigin } from "./http.ts";
import { type ConversationMailRow, conversationMail } from "./mail/messageMails.ts";
import type { SendMail } from "./mail/send.ts";
import { type RateLimitHit, limit } from "./rateLimit.ts";
import type { GetUser } from "./session.ts";

/** What start_conversation and post_conversation_message answer. */
export interface ConversationResult {
  code: string;
  reason?: string | null;
  conversationId?: string;
  messageId?: string;
  created?: boolean;
  notificationIds?: string[];
  mailIds?: string[];
  [key: string]: unknown;
}

export interface ConversationDeps {
  getUser: GetUser;
  hit: RateLimitHit;
  send: SendMail;
  mailRows: (ids: string[]) => Promise<ConversationMailRow[]>;
  markMailed: (notificationId: string) => Promise<void>;
  origins: string[];
  now: () => Date;
}

/** The codes of the database, in the words of the browser (functionError). */
export function conversationError(result: Pick<ConversationResult, "code" | "reason">): FunctionError {
  switch (result.code) {
    case "not_found":
    case "not_allowed":
      return { code: "not_found" };
    case "closed":
      return { code: "locked", ...(result.reason ? { reason: result.reason } : {}) };
    case "no_relation":
      return { code: "conflict", reason: "no_relation" };
    case "invalid":
      return { code: "invalid_input" };
    default:
      return { code: "unavailable" };
  }
}

/** Mails the rows of conversation_mail_rows and marks each that went; returns how many went. */
export async function mailConversation(ids: string[], deps: Pick<ConversationDeps, "send" | "mailRows" | "markMailed">, origin: string): Promise<number> {
  if (ids.length === 0) return 0;
  let sent = 0;
  const rows = await deps.mailRows(ids).catch(() => [] as ConversationMailRow[]);
  for (const row of rows) {
    const mail = conversationMail(origin, row);
    if (!mail) continue;
    const result = await deps.send(mail).catch(() => ({ sent: false }));
    if (!result.sent) continue;
    sent += 1;
    await deps.markMailed(row.notification_id).catch(() => undefined);
  }
  return sent;
}

export function conversationHandler<S extends z.ZodType>(options: {
  name: string;
  perHour: number;
  schema: S;
  call: (actor: string, input: z.infer<S>) => Promise<ConversationResult>;
  answer: (result: ConversationResult) => unknown;
  /** Only post-conversation-message mails. */
  mails?: boolean;
}) {
  return async function handle(request: Request, deps: ConversationDeps): Promise<Response> {
    const origin = request.headers.get("origin");
    const headers = corsHeaders(origin, deps.origins);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    if (request.method !== "POST") return fail({ code: "not_found" }, headers);

    let user;
    try {
      user = await deps.getUser(request.headers.get("authorization"));
    } catch {
      return fail({ code: "unavailable" }, headers);
    }
    if (!user) return fail({ code: "not_found" }, headers);

    try {
      const minutes = await limit(deps.hit, [`user:${user.id}`], options.name, options.perHour, 3600, deps.now());
      if (minutes !== null) return fail({ code: "rate_limited", minutes }, headers);
    } catch {
      return fail({ code: "unavailable" }, headers);
    }

    const parsed = options.schema.safeParse((await readObject(request)) ?? {});
    if (!parsed.success) {
      const field = parsed.error.issues[0]?.path[0];
      return fail({ code: "invalid_input", ...(typeof field === "string" ? { field } : {}) }, headers);
    }

    let result: ConversationResult;
    try {
      result = await options.call(user.id, parsed.data);
    } catch {
      return fail({ code: "unavailable" }, headers);
    }
    if (result.code !== "ok" || !result.conversationId) return fail(conversationError(result), headers);

    if (options.mails) {
      await mailConversation(result.mailIds ?? [], deps, siteOrigin(origin, deps.origins)).catch(() => 0);
    }
    return ok(options.answer(result), headers);
  };
}
