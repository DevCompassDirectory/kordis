// withdraw-agreement: Opdrachtbevestiging of vaste afspraak intrekken (E8 4, E12 4, DATABASE 7.1). With a
// session; whoever asked for the signatures. Only while it waits: the open requests and their links lapse,
// and whoever had not signed hears there is nothing left to sign.
import { z } from "zod";
import { corsHeaders, fail, ok, readObject } from "../_shared/http.ts";
import { signWithdrawnMail } from "../_shared/mail/signMails.ts";
import type { SendMail } from "../_shared/mail/send.ts";
import { type RateLimitHit, limit } from "../_shared/rateLimit.ts";
import type { GetUser } from "../_shared/session.ts";

export interface Withdrawn {
  code: string;
  documentId?: string;
  title?: string;
  orgName?: string;
  emails?: string[];
  bookingId?: string | null;
  standingAgreementId?: string | null;
}

export interface Deps {
  getUser: GetUser;
  hit: RateLimitHit;
  withdraw: (actor: string, documentId: string) => Promise<Withdrawn>;
  send: SendMail;
  origins: string[];
  now: () => Date;
}

const schema = z.object({ documentId: z.string().uuid() });

export async function handle(request: Request, deps: Deps): Promise<Response> {
  const headers = corsHeaders(request.headers.get("origin"), deps.origins);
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
    const minutes = await limit(deps.hit, [`user:${user.id}`], "withdraw-agreement", 30, 3600, deps.now());
    if (minutes !== null) return fail({ code: "rate_limited", minutes }, headers);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
  const parsed = schema.safeParse((await readObject(request)) ?? {});
  if (!parsed.success) return fail({ code: "invalid_input", field: "documentId" }, headers);

  let result: Withdrawn;
  try {
    result = await deps.withdraw(user.id, parsed.data.documentId);
  } catch {
    return fail({ code: "unavailable" }, headers);
  }
  if (result.code !== "ok") return fail({ code: result.code === "conflict" ? "conflict" : "not_found" }, headers);
  await Promise.all((result.emails ?? []).map((to) => deps.send(signWithdrawnMail(to, result.orgName ?? "", result.title ?? "")).catch(() => null)));
  return ok({ documentId: result.documentId, bookingId: result.bookingId ?? null, standingAgreementId: result.standingAgreementId ?? null }, headers);
}
