// remind-country-item: Herinner (E4.3 4, ARCHITECTUUR 3.74). With a session; whoever manages the booking. An
// item of the zzp'er that still has to be submitted, at most once a day. The mail names the item, the
// country and the term, never a consequence.
import { z } from "zod";
import { corsHeaders, fail, ok, readObject, siteOrigin } from "../_shared/http.ts";
import { abroadReminderMail } from "../_shared/mail/jobMails.ts";
import type { SendMail } from "../_shared/mail/send.ts";
import { type RateLimitHit, limit } from "../_shared/rateLimit.ts";
import type { GetUser } from "../_shared/session.ts";

export interface Reminded {
  code: string;
  reason?: string;
  email?: string;
  item?: string;
  countryCode?: string;
  dueOn?: string;
  bookingId?: string;
  projectName?: string;
}

export interface Deps {
  getUser: GetUser;
  hit: RateLimitHit;
  remind: (actor: string, itemId: string) => Promise<Reminded>;
  send: SendMail;
  origins: string[];
  now: () => Date;
}

const schema = z.object({ itemId: z.string().uuid() });

export async function handle(request: Request, deps: Deps): Promise<Response> {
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
    const minutes = await limit(deps.hit, [`user:${user.id}`], "remind-country-item", 60, 3600, deps.now());
    if (minutes !== null) return fail({ code: "rate_limited", minutes }, headers);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
  const parsed = schema.safeParse((await readObject(request)) ?? {});
  if (!parsed.success) return fail({ code: "invalid_input", field: "itemId" }, headers);

  let result: Reminded;
  try {
    result = await deps.remind(user.id, parsed.data.itemId);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
  if (result.code !== "ok") {
    return fail(result.code === "conflict" ? (result.reason ? { code: "conflict", reason: result.reason } : { code: "conflict" }) : { code: "not_found" }, headers);
  }
  let mailed = false;
  if (result.email) {
    const mail = abroadReminderMail(siteOrigin(origin, deps.origins), result.email, {
      item: result.item ?? "",
      countryCode: result.countryCode ?? "",
      dueOn: result.dueOn ?? "",
      projectName: result.projectName ?? "",
      bookingId: result.bookingId ?? "",
    });
    mailed = await deps.send(mail).then((r) => r.sent, () => false);
  }
  return ok({ mailed }, headers);
}
