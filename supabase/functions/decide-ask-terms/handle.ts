// decide-ask-terms: Akkoord or Niet akkoord on the other terms of a zzp'er in Uitvragen (J16, O.49a, DATABASE 0120).
// With a session, only owner and planner (decide_ask_terms_as). Akkoord holds for this inquiry alone; Niet akkoord
// lapses his yes. He reads it in the bell, without the terms.
import { z } from "zod";
import { ok, readObject } from "../_shared/http.ts";
import { type DbResult, failFrom, type SessionDeps, startWithSession } from "../_shared/inquiry.ts";

export const MAX_DECISIONS_PER_HOUR = 120;

export interface Decided extends DbResult {
  count?: number;
}

export interface Deps extends SessionDeps {
  decide: (actor: string, recipientId: string, accept: boolean) => Promise<Decided>;
}

export const schema = z.object({ recipientId: z.string().uuid(), accept: z.boolean() });

export async function handle(request: Request, deps: Deps): Promise<Response> {
  const start = await startWithSession(request, deps, "decide-ask-terms", MAX_DECISIONS_PER_HOUR);
  if (start instanceof Response) return start;
  const { headers, user } = start;
  const parsed = schema.safeParse((await readObject(request)) ?? {});
  if (!parsed.success) return failFrom({ code: "invalid_input" }, headers);
  try {
    const done = await deps.decide(user.id, parsed.data.recipientId, parsed.data.accept);
    return done.code === "ok" ? ok({ count: done.count ?? 0 }, headers) : failFrom(done, headers);
  } catch {
    return failFrom(null, headers);
  }
}
