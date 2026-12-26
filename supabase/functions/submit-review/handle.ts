// submit-review: send the terugblik of one side of a job (J9 4, DATABASE 15.6). submit_review (0070) decides who
// may, checks that the job is over, that the term runs and that his side gave nothing yet, keeps the answers and,
// when the other side already gave, writes the notification review_readable for the other side. That one gets
// mail.review.readable (review_mail_rows, 0090), never with what anyone chose or wrote. A mail that fails never
// stops the answer. Sending cannot be undone: nobody writes in reaction to the other (J9 8).
import { z } from "zod";
import { corsHeaders, type FunctionError, fail, ok, readObject, siteOrigin } from "../_shared/http.ts";
import { mailReviews, type ReviewMailRow } from "../_shared/mail/reviewMails.ts";
import type { SendMail } from "../_shared/mail/send.ts";
import { type RateLimitHit, limit } from "../_shared/rateLimit.ts";
import type { GetUser } from "../_shared/session.ts";

export const MAX_REVIEWS_PER_HOUR = 60;

export const parts = ["result", "times", "contact", "preparation", "assignment", "agreements", "site"] as const;
export const choices = ["good", "could_be_better", "not_good", "unknown"] as const;

export const schema = z.object({
  bookingId: z.string().uuid(),
  answers: z
    .partialRecord(z.enum(parts), z.enum(choices))
    .refine((value) => Object.keys(value).length === 4),
  note: z.string().trim().max(1000).nullish(),
});

export type Input = z.infer<typeof schema>;

/** What submit_review answers. */
export interface ReviewResult {
  code: string;
  reviewId?: string;
  readable?: boolean;
  notificationIds?: string[];
}

export type SubmitReview = (actor: string, input: Input) => Promise<ReviewResult>;

export interface Deps {
  getUser: GetUser;
  hit: RateLimitHit;
  send: SendMail;
  reviewRows: (ids: string[]) => Promise<ReviewMailRow[]>;
  markMailed?: (notificationId: string) => Promise<void>;
  origins: string[];
  now: () => Date;
}

/** The codes of the database, in the words of the browser (functionError). */
export function reviewError(code: string): FunctionError {
  switch (code) {
    case "not_allowed":
      return { code: "not_found" };
    case "invalid":
      return { code: "invalid_input" };
    case "closed":
      return { code: "locked", reason: "closed" };
    case "no_review":
    case "not_yet":
    case "already":
      return { code: "conflict", reason: code };
    default:
      return { code: "unavailable" };
  }
}

export const makeHandle = (call: SubmitReview) =>
  async function handle(request: Request, deps: Deps): Promise<Response> {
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
      const minutes = await limit(deps.hit, [`user:${user.id}`], "submit-review", MAX_REVIEWS_PER_HOUR, 3600, deps.now());
      if (minutes !== null) return fail({ code: "rate_limited", minutes }, headers);
    } catch {
      return fail({ code: "unavailable" }, headers);
    }

    const parsed = schema.safeParse((await readObject(request)) ?? {});
    if (!parsed.success) {
      const field = parsed.error.issues[0]?.path[0];
      return fail({ code: "invalid_input", ...(typeof field === "string" ? { field } : {}) }, headers);
    }

    let result: ReviewResult;
    try {
      result = await call(user.id, parsed.data);
    } catch {
      return fail({ code: "unavailable" }, headers);
    }
    if (result.code !== "ok") return fail(reviewError(result.code), headers);

    const mailed = await mailReviews(result.notificationIds ?? [], deps, siteOrigin(origin, deps.origins))
      .then((r) => r.sent)
      .catch(() => 0);
    return ok({ readable: result.readable === true, mailed }, headers);
  };
