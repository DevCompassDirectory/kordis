// The entry of send-reminders in Deno. Secrets at Supabase: CRON_SECRET, MAIL_API_KEY, MAIL_FROM, SITE_ORIGINS.
// Deployed with --no-verify-jwt: pg_cron calls it every morning with the secret CRON_SECRET (migration 0064),
// which the function checks itself in constant time.
import type { AskMailRow } from "../_shared/mail/askMails.ts";
import { createDb } from "../_shared/db.ts";
import { allowedOrigins, siteOrigin } from "../_shared/http.ts";
import type { CrewMailRow } from "../_shared/mail/crewMails.ts";
import type { PlanningMailRow } from "../_shared/mail/planningMails.ts";
import type { Reminder } from "../_shared/mail/reminderMails.ts";
import type { ReviewMailRow } from "../_shared/mail/reviewMails.ts";
import { brevoSender, loggedSender } from "../_shared/mail/send.ts";
import { handle } from "./handle.ts";

const db = createDb(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "");

Deno.serve((request) =>
  handle(request, {
    secret: Deno.env.get("CRON_SECRET") ?? "",
    origin: siteOrigin(null, allowedOrigins(Deno.env.get("SITE_ORIGINS"))),
    run: () => db.rpc<Reminder[]>("run_reminders", {}),
    emailed: async (id) => {
      await db.rpc("reminder_emailed", { p_id: id });
    },
    send: loggedSender(brevoSender(Deno.env.get("MAIL_API_KEY"), Deno.env.get("MAIL_FROM")), db),
    log: (message) => console.error(message),
    shiftsWithoutAnswer: () => db.rpc<string[]>("shifts_without_answer", {}),
    pendingPlanning: () => db.rpc<string[]>("pending_planning_mails", {}),
    planningRows: (ids) => db.rpc<PlanningMailRow[]>("planning_mail_rows", { p_ids: ids }),
    crewAgreementsEnding: () => db.rpc<string[]>("crew_agreements_ending", {}),
    pendingCrew: () => db.rpc<string[]>("pending_crew_mails", {}),
    crewRows: (ids) => db.rpc<CrewMailRow[]>("crew_mail_rows", { p_ids: ids }),
    queueAsks: () => db.rpc<string[]>("queue_ask_reminders", {}).then((ids) => ids ?? []),
    askRows: (ids) => db.rpc<AskMailRow[]>("ask_mail_rows", { p_ids: ids }),
    lapseReplacements: () => db.rpc<number>("lapse_replacements", {}),
    answerMails: () => db.rpc<AnswerMail[]>("ask_answer_mails", {}).then((rows) => rows ?? []),
    reviewAsks: () => db.rpc<{ notificationIds?: string[] }>("queue_review_asks", {}).then((r) => r?.notificationIds ?? []),
    reviewRows: (ids) => db.rpc<ReviewMailRow[]>("review_mail_rows", { p_ids: ids }),
  }),
);
