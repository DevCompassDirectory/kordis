// The mails of Planning (TEKSTEN-MAILS 8b, ARCHITECTUUR 3.94). A shift is in a mail as its name, its day and
// its times; never a price, a surcharge, an outcome or a reason. The rows come from planning_mail_rows (0073),
// one per notification. A zzp'er goes to his job (F4), an employee or a crew member to his agenda (G1).
import { mailDate } from "./jobMails.ts";
import type { Mail } from "./send.ts";
import { mailText, render } from "./templates.ts";

/** Equal to the register in src/core/routing/paths.ts; a test keeps them equal. */
/** The team path is /projecten/:id/team, built below as projects + id + team. */
export const planningPaths = { myJob: "/klussen/", agenda: "/agenda", projects: "/projecten/", team: "/team" } as const;

/** A shift as a line in a mail, from shift_mail_line (0076). */
export interface ShiftLine {
  name: string;
  day: string;
  start: string;
  end: string;
  nextDay: boolean;
}

export interface PlanningMailRow {
  notification_id: string;
  kind: string;
  to_email: string;
  /** company: eigenaar, planner and projectleider of the project (0079). */
  audience: "worker" | "staff" | "company";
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
  /** For the kinds about a project or a job (0076); null for the kinds about one shift. */
  person_name?: string | null;
  shifts?: ShiftLine[] | null;
}

type PlanningKey =
  | "shift.changed"
  | "shift.changedStaff"
  | "shift.removed"
  | "shift.removedStaff"
  | "shift.removedMany"
  | "shift.removedStaffMany"
  | "shift.planned"
  | "shift.added"
  | "shift.confirmed"
  | "staff.slotsOpened"
  | "shift.proposal"
  | "shift.proposalBack"
  | "shift.proposalAccepted"
  | "shift.proposalDeclined"
  | "shift.timesDeclined"
  | "shift.signedOff"
  | "shift.signedOffMany"
  | "shift.noAnswer"
  | "replacement.proposed"
  | "replacement.proposedMany"
  | "replacement.proposedChain"
  | "replacement.declined";

const footer = () => [mailText("footer.what"), mailText("footer.who"), mailText("footer.notYou")];

/** A shift in one line: the name and the times, with "the next day" for a shift past midnight. */
export function shiftRow(name: string, start: string, end: string, nextDay: boolean): string {
  return mailText(nextDay ? "shift.row.nextDay" : "shift.row", "body", { shift: name, start, end });
}

/** The shifts under a mail: a line per shift with the day before it (TEKSTEN-MAILS 8b). */
export function shiftRows(lines: ShiftLine[]): Array<[string, string]> {
  return lines.map((l) => [mailDate(l.day), shiftRow(l.name, l.start, l.end, l.nextDay)]);
}

/** {shift} in a text: the name with the day, as in opbouw op 3 maart. */
const shiftWithDay = (row: PlanningMailRow) => `${row.shift_name} op ${mailDate(row.shift_day).replace(/ \d{4}$/, "")}`;

function mail(key: PlanningKey, row: PlanningMailRow, url: string, rows: Array<[string, string]>, day?: string, extra: Record<string, string | number> = {}): Mail {
  const values = {
    orgName: row.org_name,
    projectName: row.project_name,
    shift: row.shift_name ? shiftWithDay(row) : "",
    name: row.person_name ?? "",
    ...extra,
  };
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

/**
 * Afmelden for more shifts at once (3.197): one mail per person with the shifts below, in place of one per shift.
 * The rows are of one person, one kind shift_removed and one job or project.
 */
export function shiftsRemovedMail(origin: string, rows: PlanningMailRow[]): Mail {
  const first = rows[0]!;
  const worker = first.audience === "worker";
  const url = worker && first.booking_id ? `${origin}${planningPaths.myJob}${first.booking_id}` : `${origin}${planningPaths.agenda}`;
  const lines = rows.map((r): [string, string] => [r.shift_day ? mailDate(r.shift_day) : "", shiftRow(r.shift_name, r.start_time, r.end_time, r.next_day)]);
  return mail(worker ? "shift.removedMany" : "shift.removedStaffMany", first, url, lines);
}

/** The mail for one notification of Planning, or null when this kind has no mail yet. */
export function planningMail(origin: string, row: PlanningMailRow): Mail | null {
  // The kinds about a project or a job have no single shift (0076).
  const day = row.shift_day ? mailDate(row.shift_day) : "";
  const now = row.shift_day ? shiftRow(row.shift_name, row.start_time, row.end_time, row.next_day) : "";
  const job = row.booking_id ? `${origin}${planningPaths.myJob}${row.booking_id}` : `${origin}${planningPaths.agenda}`;
  const agenda = `${origin}${planningPaths.agenda}`;
  const team = `${origin}${planningPaths.projects}${row.project_id}${planningPaths.team}`;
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
    case "shift_planned":
      return mail("shift.planned", row, agenda, shiftRows(row.shifts ?? []));
    case "shift_added":
      return mail("shift.added", row, job, shiftRows(row.shifts ?? []));
    case "planning_confirmed":
      return mail("shift.confirmed", row, agenda, []);
    case "shift_proposal":
      return mail("shift.proposal", row, team, []);
    case "shift_proposal_to_worker":
      return mail("shift.proposalBack", row, job, []);
    case "shift_proposal_accepted":
      return row.audience === "worker" ? mail("shift.proposalAccepted", row, job, []) : null;
    case "shift_proposal_declined":
      return mail("shift.proposalDeclined", row, job, []);
    case "shift_times_declined":
      return row.shift_name ? mail("shift.timesDeclined", row, team, [[day, now]]) : null;
    case "shift_no_answer":
      return row.shift_name ? mail("shift.noAnswer", row, team, [[day, now]]) : null;
    case "shift_signed_off": {
      const lines = row.shifts ?? [];
      return lines.length > 1
        ? mail("shift.signedOffMany", row, team, shiftRows(lines), undefined, { count: lines.length })
        : mail("shift.signedOff", row, team, shiftRows(lines));
    }
    // A proposal when signing off (0109): who signs off and for which shifts, never who he proposes.
    case "replacement_proposed": {
      const lines = row.shifts ?? [];
      if (row.audience === "worker") return mail("replacement.proposedChain", row, job, shiftRows(lines));
      return lines.length > 1
        ? mail("replacement.proposedMany", row, team, shiftRows(lines), undefined, { count: lines.length })
        : mail("replacement.proposed", row, team, shiftRows(lines));
    }
    case "replacement_declined":
      return mail("replacement.declined", row, job, shiftRows(row.shifts ?? []));
    case "staff_slots_opened":
      return row.person_name ? mail("staff.slotsOpened", row, `${origin}${planningPaths.projects}${row.project_id}${planningPaths.team}`, []) : null;
    default:
      return null;
  }
}

/** A shift on new times in Herinner (J2 4): the line as it was and as it becomes. */
export interface ShiftLineChange extends ShiftLine {
  /** The day it was on (0124). */
  wasDay?: string;
  wasStart: string;
  wasEnd: string;
  wasNextDay: boolean;
}

/** Herinner on new times without an answer: mail.shift.changedReminder, with Was and Wordt per shift. */
export function shiftChangedReminderMail(origin: string, to: string, bookingId: string, orgName: string, projectName: string, lines: ShiftLineChange[]): Mail | null {
  const first = lines[0];
  if (!first) return null;
  const values = { orgName, projectName, shift: `${first.name} op ${mailDate(first.day).replace(/ \d{4}$/, "")}` };
  const rows: Array<[string, string]> = lines.flatMap((l): Array<[string, string]> => [
    [mailText("shift.field.was"), `${mailDate(l.wasDay ?? l.day)}: ${shiftRow(l.name, l.wasStart, l.wasEnd, l.wasNextDay)}`],
    [mailText("shift.field.becomes"), `${mailDate(l.day)}: ${shiftRow(l.name, l.start, l.end, l.nextDay)}`],
  ]);
  const { text, html } = render({
    paragraphs: [mailText("shift.changedReminder", "body", values)],
    rows,
    button: { label: mailText("shift.changedReminder", "button", values), url: `${origin}${planningPaths.myJob}${bookingId}` },
    footer: footer(),
  });
  return { kind: "shift.changedReminder", to, subject: mailText("shift.changedReminder", "subject", values), text, html };
}
