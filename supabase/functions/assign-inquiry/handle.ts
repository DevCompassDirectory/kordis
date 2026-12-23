// assign-inquiry: Toewijzen and Dit keer niet (E15, DATABASE 5.10 and 12, ARCHITECTUUR 3.76). With a session,
// owner or planner. Within the date of his answer a yes is his consent: the job is accepted at once and he
// gets a mail to the job, then the documents to sign. After that date it is an ordinary invitation with a
// link to D2 per job. Without terms it is a concept on E6, and nothing is sent yet.
import { z } from "zod";
import { ok, readObject, siteOrigin } from "../_shared/http.ts";
import { type DbResult, failFrom, type SessionDeps, sendAll, startWithSession } from "../_shared/inquiry.ts";
import { inquiryAssignedMail, inquiryNotThisTimeMail } from "../_shared/mail/inquiryMails.ts";
import { jobInviteMail } from "../_shared/mail/jobMails.ts";
import type { Mail, SendMail } from "../_shared/mail/send.ts";
import { signRequestMail } from "../_shared/mail/signMails.ts";
import { newToken, tokenHash } from "../_shared/token.ts";

export const MAX_ASSIGNS_PER_HOUR = 120;
/** A partly yes becomes one job per run of days; each invitation needs its own link. */
export const MAX_JOBS = 40;

export interface Job {
  bookingId: string;
  startsOn: string;
  endsOn: string;
  token: number | null;
  deadline: string | null;
}

export interface Assigned extends DbResult {
  result?: "accepted" | "invited" | "draft" | "not_this_time";
  jobs?: Job[];
  email?: string;
  name?: string;
  orgName?: string;
  inviterName?: string;
  projectName?: string;
  projectId?: string;
  inquiryId?: string;
}

export interface Deps extends SessionDeps {
  assign: (actor: string, responseId: string, action: "assign" | "not_this_time", hashes: string[]) => Promise<Assigned>;
  send: SendMail;
  pendingSignatures?: (bookingId: string) => Promise<string[]>;
  issueSignature?: (requestId: string, tokenHash: string) => Promise<{ code: string; email?: string; title?: string; orgName?: string }>;
  newToken?: () => string;
}

export const schema = z.object({ responseId: z.string().uuid(), action: z.enum(["assign", "not_this_time"]) });

export async function handle(request: Request, deps: Deps): Promise<Response> {
  const start = await startWithSession(request, deps, "assign-inquiry", MAX_ASSIGNS_PER_HOUR);
  if (start instanceof Response) return start;
  const { headers, user } = start;
  const parsed = schema.safeParse((await readObject(request)) ?? {});
  if (!parsed.success) return failFrom({ code: "invalid_input" }, headers);
  const site = siteOrigin(request.headers.get("origin"), deps.origins);
  const make = deps.newToken ?? newToken;

  try {
    const links = parsed.data.action === "assign" ? Array.from({ length: MAX_JOBS }, () => make()) : [];
    const hashes = await Promise.all(links.map((link) => tokenHash(link)));
    const done = await deps.assign(user.id, parsed.data.responseId, parsed.data.action, hashes);
    if (done.code !== "ok" || !done.result) return failFrom(done, headers);
    const jobs = done.jobs ?? [];
    const to = done.email ?? "";
    const mails: Mail[] = [];
    if (to && done.result === "not_this_time") mails.push(inquiryNotThisTimeMail(to, done.orgName ?? "", done.projectName ?? ""));
    if (to && done.result === "accepted" && jobs[0]) {
      mails.push(inquiryAssignedMail(site, to, jobs[0].bookingId, done.orgName ?? "", done.projectName ?? ""));
    }
    if (to && done.result === "invited") {
      for (const job of jobs) {
        const link = job.token ? links[job.token - 1] : undefined;
        if (!link) continue;
        mails.push(jobInviteMail(site, to, link, {
          name: done.inviterName ?? "", orgName: done.orgName ?? "", projectName: done.projectName ?? "",
          from: job.startsOn, to: job.endsOn, deadline: job.deadline ?? job.startsOn,
        }));
      }
    }
    await sendAll(deps.send, mails);
    // Accepted at once: the documents of the project wait for his signature, as after Accepteren (2.13).
    if (done.result === "accepted" && deps.pendingSignatures && deps.issueSignature) {
      for (const job of jobs) {
        const pending = await deps.pendingSignatures(job.bookingId).catch(() => [] as string[]);
        for (const requestId of pending) {
          const link = make();
          const issued = await deps.issueSignature(requestId, await tokenHash(link)).catch(() => null);
          if (issued?.code !== "ok" || !issued.email) continue;
          await deps.send(signRequestMail(site, issued.email, link, issued.orgName ?? "", issued.title ?? "")).catch(() => undefined);
        }
      }
    }
    return ok({ result: done.result, bookingIds: jobs.map((j) => j.bookingId), projectId: done.projectId ?? null }, headers);
  } catch {
    return failFrom(null, headers);
  }
}
