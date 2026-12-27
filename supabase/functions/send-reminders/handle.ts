// send-reminders: the daily run (DATABASE 9.3 and 12, G3, step 3.3, ARCHITECTUUR 3.84). Called by pg_cron every
// morning with the secret CRON_SECRET; anyone else gets not_found. The database writes today's reminders in
// run_reminders, at most one a day per person, kind and subject, and gives what each mail needs. A second run
// on the same day gives nothing, so nothing goes twice. A mail that fails stops nothing: the notification is
// there in the app, and emailed_at stays empty.
import { hasSecret } from "../_shared/admin.ts";
import { fail, ok } from "../_shared/http.ts";
import { type Reminder, reminderMail } from "../_shared/mail/reminderMails.ts";
import { type AskMailRow, askAnswersMail, mailAsks } from "../_shared/mail/askMails.ts";
import { type CrewMailRow, crewMail } from "../_shared/mail/crewMails.ts";
import { type PlanningMailRow, planningMail } from "../_shared/mail/planningMails.ts";
import { mailReviews, type ReviewMailRow } from "../_shared/mail/reviewMails.ts";
import type { SendMail } from "../_shared/mail/send.ts";

export interface Deps {
  secret: string;
  origin: string;
  run: () => Promise<Reminder[]>;
  emailed: (id: string) => Promise<void>;
  send: SendMail;
  log: (message: string) => void;
  /** The notifications of Planning that no edge function mails, now staff_slots_opened (0076). */
  pendingPlanning?: () => Promise<string[]>;
  /** Changed shifts that began without an answer: once a notification to the planners (0079). */
  shiftsWithoutAnswer?: () => Promise<string[]>;
  planningRows?: (ids: string[]) => Promise<PlanningMailRow[]>;
  /** Agreements of a crew supplier whose last day is 30 days away: the notifications to both sides (0083). */
  crewAgreementsEnding?: () => Promise<string[]>;
  /** Those reminders that are not mailed yet, and what each mail needs (crew_mail_rows). */
  pendingCrew?: () => Promise<string[]>;
  crewRows?: (ids: string[]) => Promise<CrewMailRow[]>;
  /** The question Hoe ging het? of the terugblik (queue_review_asks, 0070): the new notifications, once per side. */
  reviewAsks?: () => Promise<string[]>;
  /** What each mail of the terugblik needs (review_mail_rows, 0090). */
  reviewRows?: (ids: string[]) => Promise<ReviewMailRow[]>;
  /** The inquiry of a project (0103): a yes that lapses soon or lapsed, the new notifications (queue_ask_reminders). */
  queueAsks?: () => Promise<string[]>;
  askRows?: (ids: string[]) => Promise<AskMailRow[]>;
  /** A proposed replacement whose shifts all began lapses (lapse_replacements, 0109): how many. */
  lapseReplacements?: () => Promise<number>;
  /** At most one mail a day per inquiry of a project about new answers (ask_answer_mails). */
  answerMails?: () => Promise<AnswerMail[]>;
}

/** What ask_answer_mails (0103) gives per inquiry. */
export interface AnswerMail {
  inquiry_id: string;
  project_id: string;
  project_name: string;
  emails: string[];
}

export async function handle(request: Request, deps: Deps): Promise<Response> {
  const headers = { "Content-Type": "application/json" };
  if (request.method !== "POST") return fail({ code: "not_found" }, headers);
  if (!hasSecret(request.headers.get("authorization"), deps.secret)) return fail({ code: "not_found" }, headers);

  let reminders: Reminder[];
  try {
    reminders = (await deps.run()) ?? [];
  } catch {
    deps.log("send-reminders: run_reminders failed");
    return fail({ code: "unavailable" }, headers);
  }

  let mailed = 0;
  let failed = 0;
  for (const reminder of reminders) {
    const mail = reminderMail(deps.origin, reminder);
    if (!mail) continue;
    const result = await deps.send(mail);
    if (!result.sent) {
      failed++;
      deps.log(`send-reminders: mail of ${reminder.id} not sent`);
      continue;
    }
    mailed++;
    await deps.emailed(reminder.id).catch(() => deps.log(`send-reminders: emailed_at of ${reminder.id} not set`));
  }
  // Een vervanger die werd voorgedragen voor shifts die al begonnen, vervalt (ARCHITECTUUR 3.139). No mail.
  if (deps.lapseReplacements) await deps.lapseReplacements().catch(() => deps.log("send-reminders: lapse_replacements failed"));
  // De komende shifts van een medewerker zijn open: written by a trigger when access is taken away (H3).
  // Een gewijzigde shift begon zonder antwoord (team.waiting.noAnswer): the notifications first, then mailed below.
  if (deps.shiftsWithoutAnswer) await deps.shiftsWithoutAnswer().catch(() => [] as string[]);
  if (deps.pendingPlanning && deps.planningRows) {
    const ids = await deps.pendingPlanning().catch(() => [] as string[]);
    const rows = ids.length ? await deps.planningRows(ids).catch(() => [] as PlanningMailRow[]) : [];
    for (const row of rows) {
      const mail = planningMail(deps.origin, row);
      if (!mail) continue;
      const result = await deps.send(mail);
      if (!result.sent) {
        failed++;
        deps.log(`send-reminders: mail of ${row.notification_id} not sent`);
        continue;
      }
      mailed++;
      await deps.emailed(row.notification_id).catch(() => deps.log(`send-reminders: emailed_at of ${row.notification_id} not set`));
    }
  }
  // Een maand voor het einde van een afspraak met een crew-leverancier (J10 5): mail.crew.agreementEnding to both
  // sides, in the group of each side (Crew leveren or Planning). No deadline, so no "Altijd per mail".
  if (deps.crewAgreementsEnding) await deps.crewAgreementsEnding().catch(() => [] as string[]);
  if (deps.pendingCrew && deps.crewRows) {
    const ids = await deps.pendingCrew().catch(() => [] as string[]);
    const rows = ids.length ? await deps.crewRows(ids).catch(() => [] as CrewMailRow[]) : [];
    for (const row of rows) {
      const mail = crewMail(deps.origin, row);
      if (!mail) continue;
      const result = await deps.send(mail);
      if (!result.sent) {
        failed++;
        deps.log(`send-reminders: mail of ${row.notification_id} not sent`);
        continue;
      }
      mailed++;
      await deps.emailed(row.notification_id).catch(() => deps.log(`send-reminders: emailed_at of ${row.notification_id} not set`));
    }
  }
  // Hoe ging het? (J9 2): the day after the last day of a job, to each side that gave nothing and was not asked.
  // More jobs for one person in this run are one mail.review.askMany. The database asks each side once, so a second
  // run on the same day gives no ids and sends nothing.
  if (deps.reviewAsks && deps.reviewRows) {
    const ids = await deps.reviewAsks().catch(() => {
      deps.log("send-reminders: queue_review_asks failed");
      return [] as string[];
    });
    const reviews = await mailReviews(ids ?? [], { send: deps.send, reviewRows: deps.reviewRows, markMailed: deps.emailed }, deps.origin)
      .catch(() => ({ sent: 0, failed: 0 }));
    mailed += reviews.sent;
    failed += reviews.failed;
  }
  // Uitvragen (TEKSTEN-MAILS 8c): two days before the last day of a yes to the company, after it to the zzp'er; more
  // for one person and project in this run are one mail.ask.lapsingMany. Then mail.ask.answers, once a day per inquiry.
  if (deps.queueAsks && deps.askRows) {
    const ids = await deps.queueAsks().catch(() => {
      deps.log("send-reminders: queue_ask_reminders failed");
      return [] as string[];
    });
    const rows = ids.length ? await deps.askRows(ids).catch(() => [] as AskMailRow[]) : [];
    mailed += await mailAsks(rows, { send: deps.send, markMailed: deps.emailed }, deps.origin).catch(() => 0);
  }
  if (deps.answerMails) {
    const due = await deps.answerMails().catch(() => {
      deps.log("send-reminders: ask_answer_mails failed");
      return [] as AnswerMail[];
    });
    for (const inquiry of due) {
      for (const to of inquiry.emails) {
        const result = await deps.send(askAnswersMail(deps.origin, to, inquiry.project_id, inquiry.project_name)).catch(() => ({ sent: false }));
        if (result.sent) mailed++;
        else failed++;
      }
    }
  }
  return ok({ made: reminders.length, mailed, failed }, headers);
}
