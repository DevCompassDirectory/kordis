// add-ask-places: Plekken erbij in Uitvragen (J16, U.9, DATABASE 16.9). With a session. Lines are added to a sent
// inquiry; only the zzp'ers given are asked them, each with mail.ask.changed and only the new shifts
// (add_ask_places_as). More places at a supplier stay add-crew-slots.
import { z } from "zod";
import { ok, readObject, siteOrigin } from "../_shared/http.ts";
import { type DbResult, failFrom, type SessionDeps, sendAll, startWithSession } from "../_shared/inquiry.ts";
import { askChangedMail } from "../_shared/mail/askMails.ts";
import type { ShiftLine } from "../_shared/mail/planningMails.ts";
import type { SendMail } from "../_shared/mail/send.ts";

export const MAX_ADDS_PER_HOUR = 60;

export interface PlacesAdded extends DbResult {
  items?: string[];
  addedLines?: ShiftLine[];
  recipients?: Array<{ recipientId: string; email: string | null }>;
  orgName?: string;
  projectName?: string;
  feedbackBy?: string;
}

export interface Deps extends SessionDeps {
  add: (actor: string, inquiryId: string, items: Array<{ shiftId: string; roleId: string; slotCount: number }>, recipientIds: string[]) => Promise<PlacesAdded>;
  send: SendMail;
}

export const schema = z.object({
  inquiryId: z.string().uuid(),
  items: z.array(z.object({
    shiftId: z.string().uuid(),
    roleId: z.string().uuid(),
    slotCount: z.number().int().min(1).max(100),
  })).min(1).max(200),
  recipientIds: z.array(z.string().uuid()).max(500).default([]),
});

export async function handle(request: Request, deps: Deps): Promise<Response> {
  const start = await startWithSession(request, deps, "add-ask-places", MAX_ADDS_PER_HOUR);
  if (start instanceof Response) return start;
  const { headers, user } = start;
  const parsed = schema.safeParse((await readObject(request)) ?? {});
  if (!parsed.success) {
    const first = parsed.error.issues[0]?.path[0];
    const field = first === "inquiryId" ? "inquiryId" : first === "recipientIds" ? "who" : "items";
    return failFrom({ code: "invalid_input", field }, headers);
  }
  const site = siteOrigin(request.headers.get("origin"), deps.origins);
  const { inquiryId } = parsed.data;

  try {
    const done = await deps.add(user.id, inquiryId, parsed.data.items, parsed.data.recipientIds);
    if (done.code !== "ok") return failFrom(done, headers);
    const mails = (done.recipients ?? []).flatMap((r) => {
      const m = r.email
        ? askChangedMail(site, r.email, inquiryId, done.orgName ?? "", done.projectName ?? "", done.feedbackBy ?? "", done.addedLines ?? [])
        : null;
      return m ? [m] : [];
    });
    const mailed = await sendAll(deps.send, mails);
    return ok({ items: done.items?.length ?? 0, mailed }, headers);
  } catch {
    return failFrom(null, headers);
  }
}
