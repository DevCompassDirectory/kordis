// The mails of Planning (TEKSTEN-MAILS 8b, ARCHITECTUUR 3.94). A shift is in a mail as its name, its day and
// its times; never a price, a surcharge, an outcome or a reason. The rows come from planning_mail_rows (0073),
// one per notification. A zzp'er goes to his job (F4), an employee or a crew member to his agenda (G1).
import { mailDate } from "./jobMails.ts";
import type { Mail } from "./send.ts";
import { mailText, render } from "./templates.ts";

/** Equal to the register in src/core/routing/paths.ts; a test keeps them equal. */
export const planningPaths = { myJob: "/klussen/", agenda: "/agenda" } as const;

export interface PlanningMailRow {
  notification_id: string;
  kind: string;
  to_email: string;
  audience: "worker" | "staff";
  project_id: string;
  project_name: string;
  org_name: string;
  booking_id: string | null;
  shift_name: string;
  shift_day: string;
  start_time: string;
  end_time: string;
  next_day: boolean;
  was_start: string | null;
  was_end: string | null;
  was_next_day: boolean | null;
}

type PlanningKey = "shift.changed" | "shift.changedStaff" | "shift.removed" | "shift.removedStaff";

const footer = () => [mailText("footer.what"), mailText("footer.who"), mailText("footer.notYou")];

/** A shift in one line: the name and the times, with "the next day" for a shift past midnight. */
export function shiftRow(name: string, start: string, end: string, nextDay: boolean): string {
  return mailText(nextDay ? "shift.row.nextDay" : "shift.row", "body", { shift: name, start, end });
}

/** {shift} in a text: the name with the day, as in opbouw op 3 maart. */
const shiftWithDay = (row: PlanningMailRow) => `${row.shift_name} op ${mailDate(row.shift_day).replace(/ \d{4}$/, "")}`;

function mail(key: PlanningKey, row: PlanningMailRow, url: string, rows: Array<[string, string]>, day?: string): Mail {
  const values = { orgName: row.org_name, projectName: row.project_name, shift: shiftWithDay(row) };
  const { text, html } = render({
    paragraphs: [mailText(key, "body", values), ...(day ? [day] : [])],
    rows,
    button: { label: mailText(key, "button", values), url },
    footer: footer(),
  });
  return {
    kind: key,
    to: row.to_email,
    subject: mailText(key, "subject", values),
    text,
    html,
    subjectTable: "notifications",
    subjectId: row.notification_id,
  };
}

/** The mail for one notification of Planning, or null when this kind has no mail yet. */
export function planningMail(origin: string, row: PlanningMailRow): Mail | null {
  const day = mailDate(row.shift_day);
  const now = shiftRow(row.shift_name, row.start_time, row.end_time, row.next_day);
  const job = row.booking_id ? `${origin}${planningPaths.myJob}${row.booking_id}` : `${origin}${planningPaths.agenda}`;
  const agenda = `${origin}${planningPaths.agenda}`;
  switch (row.kind) {
    case "shift_change_proposed": {
      const was = row.was_start && row.was_end
        ? shiftRow(row.shift_name, row.was_start, row.was_end, row.was_next_day ?? false)
        : now;
      return mail("shift.changed", row, job, [
        [mailText("shift.field.was"), was],
        [mailText("shift.field.becomes"), now],
      ], day);
    }
    case "shift_changed":
      return mail("shift.changedStaff", row, agenda, [[day, now]]);
    case "shift_removed":
      return row.audience === "worker"
        ? mail("shift.removed", row, job, [[day, now]])
        : mail("shift.removedStaff", row, agenda, [[day, now]]);
    default:
      return null;
  }
}
