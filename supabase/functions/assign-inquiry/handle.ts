// assign-inquiry: Toewijzen and Dit keer niet (E15, DATABASE 5.10 and 12, ARCHITECTUUR 3.76). With a session,
// owner or planner. Within the date of his answer a yes is his consent: the job is accepted at once and he
// gets a mail to the job, then the documents to sign. After that date it is an ordinary invitation with a
// link to D2 per job. Without terms it is a concept on E6, and nothing is sent yet.
// An inquiry per shift (P.11, E15 10 in Inhuur) is assigned per person and project: the chosen yes lines become
// one job with his shifts. Within the term mail.inquiry.assignedShifts with his shifts, and his other yes lines
// there get Dit keer niet in the same step (no extra mail: that mail says they are free). After the term
// mail.job.inviteShifts with a link to D2, shifts added to an accepted job mail.shift.added; then, and for a
// concept, his other yes lines stay open.
import { z } from "zod";
import { ok, readObject, siteOrigin } from "../_shared/http.ts";
import { type DbResult, failFrom, type SessionDeps, sendAll, startWithSession } from "../_shared/inquiry.ts";
import { type AskMailRow, askApprovedMail, askNotThisTimeMail, mailAsks } from "../_shared/mail/askMails.ts";
import { inquiryAssignedMail, inquiryAssignedShiftsMail, inquiryNotThisTimeMail } from "../_shared/mail/inquiryMails.ts";
import { jobInviteMail } from "../_shared/mail/jobMails.ts";
import { type PlanningMailRow, type ShiftLine, shiftRows } from "../_shared/mail/planningMails.ts";
import { mailPlanning } from "../_shared/planning.ts";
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

/** What assign_inquiry_shifts_as (0080) gives back: one job of one person on one project. */
export interface AssignedShifts extends DbResult {
  result?: "accepted" | "invited" | "draft" | "added" | "not_this_time";
  bookingId?: string;
  bookingState?: string;
  created?: boolean;
  token?: number | null;
  deadline?: string | null;
  startsOn?: string;
  endsOn?: string;
  shifts?: Array<ShiftLine & { shiftId: string; roleName: string }>;
  days?: string[];
  assigned?: number;
  notThisTime?: number;
  count?: number;
  notificationIds?: string[];
  email?: string | null;
  name?: string;
  orgName?: string;
  inviterName?: string;
  projectName?: string;
  projectId?: string;
  inquiryId?: string;
  /** An inquiry of a project (U.2): the mails of TEKSTEN-MAILS 8c. */
  ask?: boolean;
}

export interface ShiftAssign {
  recipientId: string;
  projectId: string;
  responseIds: string[];
  action: "assign" | "not_this_time";
}

export interface Deps extends SessionDeps {
  assign: (actor: string, responseId: string, action: "assign" | "not_this_time", hashes: string[]) => Promise<Assigned>;
  assignShifts?: (actor: string, input: ShiftAssign, hashes: string[]) => Promise<AssignedShifts>;
  /** planning_mail_rows (0076), for Meer shifts on a job he already accepted. */
  mailRows?: (ids: string[]) => Promise<PlanningMailRow[]>;
  /** ask_mail_rows (0103): Dit keer niet for who still had a yes on a line that is now full. */
  askRows?: (ids: string[]) => Promise<AskMailRow[]>;
  markMailed?: (id: string) => Promise<void>;
  send: SendMail;
  pendingSignatures?: (bookingId: string) => Promise<string[]>;
  issueSignature?: (requestId: string, tokenHash: string) => Promise<{ code: string; email?: string; title?: string; orgName?: string }>;
  newToken?: () => string;
}

const action = z.enum(["assign", "not_this_time"]);
export const schema = z.object({ responseId: z.string().uuid(), action });
/** Per person and project, for an inquiry per shift (the database takes at most 500 lines). */
export const shiftSchema = z.object({
  recipientId: z.string().uuid(),
  projectId: z.string().uuid(),
  responseIds: z.array(z.string().uuid()).min(1).max(500),
  action,
});

export async function handle(request: Request, deps: Deps): Promise<Response> {
  const start = await startWithSession(request, deps, "assign-inquiry", MAX_ASSIGNS_PER_HOUR);
  if (start instanceof Response) return start;
  const { headers, user } = start;
  const body = (await readObject(request, 40_000)) ?? {};
  const site = siteOrigin(request.headers.get("origin"), deps.origins);
  const make = deps.newToken ?? newToken;
  const perShift = shiftSchema.safeParse(body);
  if (perShift.success) return assignShifts(perShift.data, user.id, site, headers, deps, make);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return failFrom({ code: "invalid_input" }, headers);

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
    // Accepted at once: the documents of the project wait for his signature.
    if (done.result === "accepted") await requestSignatures(jobs.map((j) => j.bookingId), site, deps, make);
    return ok({ result: done.result, bookingIds: jobs.map((j) => j.bookingId), projectId: done.projectId ?? null }, headers);
  } catch {
    return failFrom(null, headers);
  }
}

/** The documents of the project wait for his signature, as after Accepteren (2.13). */
async function requestSignatures(bookingIds: string[], site: string, deps: Deps, make: () => string): Promise<void> {
  if (!deps.pendingSignatures || !deps.issueSignature) return;
  for (const bookingId of bookingIds) {
    const pending = await deps.pendingSignatures(bookingId).catch(() => [] as string[]);
    for (const requestId of pending) {
      const link = make();
      const issued = await deps.issueSignature(requestId, await tokenHash(link)).catch(() => null);
      if (issued?.code !== "ok" || !issued.email) continue;
      await deps.send(signRequestMail(site, issued.email, link, issued.orgName ?? "", issued.title ?? "")).catch(() => undefined);
    }
  }
}

/** Toewijzen or Dit keer niet on the yes lines of one person on one project (assign_inquiry_shifts_as, 0080). */
async function assignShifts(
  input: ShiftAssign,
  actor: string,
  site: string,
  headers: Record<string, string>,
  deps: Deps,
  make: () => string,
): Promise<Response> {
  if (!deps.assignShifts) return failFrom({ code: "invalid_input" }, headers);
  try {
    // One job per person and project: a new invitation needs one link.
    const link = input.action === "assign" ? make() : null;
    const done = await deps.assignShifts(actor, input, link ? [await tokenHash(link)] : []);
    if (done.code !== "ok" || !done.result) return failFrom(done, headers);
    const to = done.email ?? "";
    const shifts = done.shifts ?? [];
    const mails: Mail[] = [];
    if (done.ask) {
      // An inquiry of a project: within his days a yes is his consent, so the job is there, accepted (J16 7).
      if (to && done.result === "not_this_time") mails.push(askNotThisTimeMail(to, done.orgName ?? "", done.projectName ?? "", shifts));
      if (to && done.result === "accepted" && done.bookingId) {
        mails.push(askApprovedMail(site, to, done.bookingId, done.orgName ?? "", done.projectName ?? "", shifts));
      }
    } else {
      if (to && done.result === "not_this_time") mails.push(inquiryNotThisTimeMail(to, done.orgName ?? "", done.projectName ?? ""));
      if (to && done.result === "accepted" && done.bookingId) {
        mails.push(inquiryAssignedShiftsMail(site, to, done.bookingId, done.orgName ?? "", done.projectName ?? "", shifts));
      }
    }
    if (to && done.result === "invited" && link && done.token === 1) {
      mails.push(jobInviteMail(site, to, link, {
        name: done.inviterName ?? "", orgName: done.orgName ?? "", projectName: done.projectName ?? "",
        from: done.startsOn ?? "", to: done.endsOn ?? "", deadline: done.deadline ?? done.startsOn ?? "",
      }, shiftRows(shifts)));
    }
    await sendAll(deps.send, mails);
    // Meer shifts on a job he already accepted: he answers per shift (mail.shift.added, from its notification).
    if (done.result === "added" && deps.mailRows) {
      await mailPlanning(done.notificationIds ?? [], { send: deps.send, mailRows: deps.mailRows }, site).catch(() => 0);
    }
    // Who still had a yes on a line that is now full: Dit keer niet, with his shifts (ask_mail_rows).
    if (done.ask && deps.askRows && (done.notificationIds ?? []).length > 0) {
      const rows = await deps.askRows(done.notificationIds ?? []).catch(() => [] as AskMailRow[]);
      await mailAsks(rows, { send: deps.send, markMailed: deps.markMailed }, site).catch(() => 0);
    }
    if (done.result === "accepted" && done.created && done.bookingId) await requestSignatures([done.bookingId], site, deps, make);
    return ok({
      result: done.result,
      bookingIds: done.bookingId ? [done.bookingId] : [],
      bookingId: done.bookingId ?? null,
      projectId: done.projectId ?? input.projectId,
      assigned: done.assigned ?? done.count ?? 0,
      notThisTime: done.notThisTime ?? 0,
    }, headers);
  } catch {
    return failFrom(null, headers);
  }
}
