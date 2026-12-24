// send-reminders: the daily run (DATABASE 9.3 and 12, G3, step 3.3, ARCHITECTUUR 3.84). Called by pg_cron every
// morning with the secret CRON_SECRET; anyone else gets not_found. The database writes today's reminders in
// run_reminders, at most one a day per person, kind and subject, and gives what each mail needs. A second run
// on the same day gives nothing, so nothing goes twice. A mail that fails stops nothing: the notification is
// there in the app, and emailed_at stays empty.
import { hasSecret } from "../_shared/admin.ts";
import { fail, ok } from "../_shared/http.ts";
import { type Reminder, reminderMail } from "../_shared/mail/reminderMails.ts";
import type { SendMail } from "../_shared/mail/send.ts";

export interface Deps {
  secret: string;
  origin: string;
  run: () => Promise<Reminder[]>;
  emailed: (id: string) => Promise<void>;
  send: SendMail;
  log: (message: string) => void;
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
  return ok({ made: reminders.length, mailed, failed }, headers);
}
