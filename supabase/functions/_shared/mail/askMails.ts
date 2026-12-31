// The mails of the inquiry of a project (TEKSTEN-MAILS 8c, J16, ARCHITECTUUR 3.135). Never a price, a surcharge, an
// outcome other than the one the mail is about, or the text of a message. The zzp'er goes to his inquiry (D4 with
// the token when it is new, F8 after that) or to his job; the supplier to the request (J12); the company to
// Uitvragen or Inplannen of the project. A day line has no times: it is the role with the day.
import { mailDate } from "./jobMails.ts";
import { type ShiftLine, shiftRow } from "./planningMails.ts";
import type { Mail, MailGroup } from "./send.ts";
import { mailText, render } from "./templates.ts";

/** Equal to the register in src/core/routing/paths.ts; a test keeps them equal. */
export const askPaths = {
  link: "/uitvraag/",
  mine: "/mijn-uitvragen/",
  job: "/klussen/",
  request: "/aanvragen/",
  project: "/projecten/",
  ask: "/uitvragen",
  team: "/team",
} as const;

type AskKey =
  | "ask.new"
  | "ask.reminder"
  | "ask.approved"
  | "ask.lapsed"
  | "ask.shiftChanged"
  | "ask.notThisTime"
  | "ask.closed"
  | "ask.changed"
  | "ask.again"
  | "ask.removed"
  | "ask.supplierNew"
  | "ask.supplierReminder"
  | "ask.nameReturned"
  | "ask.supplierClosed"
  | "ask.answers"
  | "ask.lapsing"
  | "ask.lapsingMany";

const footer = () => [mailText("footer.what"), mailText("footer.who"), mailText("footer.notYou")];

/** A line under the mail: the day, and the shift with its times, or the role alone on a day line. */
export function askRows(lines: ShiftLine[]): Array<[string, string]> {
  return lines.map((l) => [mailDate(l.day), l.start ? shiftRow(l.name, l.start, l.end, l.nextDay) : l.name]);
}

/** {shift} in a text: the name with the day, as in opbouw op 3 maart. */
export const shiftWithDay = (line: ShiftLine) => `${line.name} op ${mailDate(line.day).replace(/ \d{4}$/, "")}`;

function mail(key: AskKey, to: string, values: Record<string, string>, url: string | null, options: {
  rows?: Array<[string, string]>;
  extra?: string;
  group?: MailGroup;
} = {}): Mail {
  const { text, html } = render({
    paragraphs: [mailText(key, "body", values), ...(options.extra ? [options.extra] : [])],
    ...(options.rows && options.rows.length > 0 ? { rows: options.rows } : {}),
    ...(url ? { button: { label: mailText(key, "button", values), url } } : {}),
    footer: footer(),
  });
  return { kind: key, to, subject: mailText(key, "subject", values), text, html, ...(options.group ? { group: options.group } : {}) };
}

export const myAskUrl = (origin: string, inquiryId: string) => `${origin}${askPaths.mine}${inquiryId}`;
export const projectAskUrl = (origin: string, projectId: string) => `${origin}${askPaths.project}${projectId}${askPaths.ask}`;
export const projectTeamUrl = (origin: string, projectId: string) => `${origin}${askPaths.project}${projectId}${askPaths.team}`;
export const requestUrl = (origin: string, requestId: string) => `${origin}${askPaths.request}${requestId}`;

// To the zzp'er.

export interface AskNew {
  name: string;
  orgName: string;
  projectName: string;
  from: string;
  to: string;
  date: string;
  shifts: ShiftLine[];
}

/** Versturen: the shifts he is asked for, with the link to D4. */
export const askNewMail = (origin: string, to: string, token: string, v: AskNew) =>
  mail("ask.new", to, {
    name: v.name, orgName: v.orgName, projectName: v.projectName, from: mailDate(v.from), to: mailDate(v.to), date: mailDate(v.date),
  }, `${origin}${askPaths.link}${token}`, { rows: askRows(v.shifts) });

/** Herinneren: to his inquiry in the app. */
export const askReminderMail = (origin: string, to: string, inquiryId: string, orgName: string, projectName: string, date: string) =>
  mail("ask.reminder", to, { orgName, projectName, date: mailDate(date) }, myAskUrl(origin, inquiryId));

/** Akkoord: the job is there and accepted, with his shifts. In the group Klus. */
export const askApprovedMail = (origin: string, to: string, bookingId: string, orgName: string, projectName: string, shifts: ShiftLine[]) =>
  mail("ask.approved", to, { orgName, projectName }, `${origin}${askPaths.job}${bookingId}`, { rows: askRows(shifts), group: "booking" });

/** A yes past its last day: the shifts are free again. */
export const askLapsedMail = (origin: string, to: string, inquiryId: string, orgName: string, projectName: string, shifts: ShiftLine[]) =>
  mail("ask.lapsed", to, { orgName, projectName }, myAskUrl(origin, inquiryId), { rows: askRows(shifts) });

/** A shift changed after he answered: answer again. Under it the shift with its new times. */
export function askShiftChangedMail(origin: string, to: string, inquiryId: string, orgName: string, projectName: string, shifts: ShiftLine[]): Mail | null {
  const first = shifts[0];
  if (!first) return null;
  const shift = shifts.length === 1 ? shiftWithDay(first) : shifts.map(shiftWithDay).join(", ");
  return mail("ask.shiftChanged", to, { orgName, projectName, shift }, myAskUrl(origin, inquiryId), { rows: askRows(shifts) });
}

/** Dit keer niet, by hand or because the line is full: no button. */
export const askNotThisTimeMail = (to: string, orgName: string, projectName: string, shifts: ShiftLine[]) =>
  mail("ask.notThisTime", to, { orgName, projectName }, null, { rows: askRows(shifts) });

/** Closed, to who did not answer: no button. */
export const askClosedMail = (to: string, orgName: string, projectName: string) => mail("ask.closed", to, { orgName, projectName }, null);

/** Aanpassen or Plekken erbij (U.9): the shifts he is now asked for too, to his inquiry in the app. */
export function askChangedMail(origin: string, to: string, inquiryId: string, orgName: string, projectName: string, date: string, shifts: ShiftLine[]): Mail | null {
  if (shifts.length === 0) return null;
  return mail("ask.changed", to, { orgName, projectName, date: mailDate(date) }, myAskUrl(origin, inquiryId), { rows: askRows(shifts) });
}

/** Opnieuw vragen (U.9): the shifts where he said Kan niet or his yes went, asked again. */
export function askAgainMail(origin: string, to: string, inquiryId: string, orgName: string, projectName: string, date: string, shifts: ShiftLine[]): Mail | null {
  if (shifts.length === 0) return null;
  return mail("ask.again", to, { orgName, projectName, date: mailDate(date) }, myAskUrl(origin, inquiryId), { rows: askRows(shifts) });
}

/** Verwijderen uit de uitvraag (U.9): no button, his link no longer works. */
export const askRemovedMail = (to: string, orgName: string, projectName: string) => mail("ask.removed", to, { orgName, projectName }, null);

// To the supplier, in the group Crew leveren. No names of his crew.

export interface SupplierNew {
  name: string;
  orgName: string;
  projectName: string;
  from: string;
  to: string;
  date: string;
  preferred: boolean;
  /** The company asks him to share the names of his crew (0133). */
  askNames?: boolean;
}

export const askSupplierNewMail = (origin: string, to: string, requestId: string, v: SupplierNew) =>
  mail("ask.supplierNew", to, {
    name: v.name, orgName: v.orgName, projectName: v.projectName, from: mailDate(v.from), to: mailDate(v.to), date: mailDate(v.date),
  }, requestUrl(origin, requestId), {
    extra: [v.preferred ? mailText("ask.supplierNew.preferred") : "", v.askNames ? mailText("ask.supplierNew.names", "body", { orgName: v.orgName }) : ""]
      .filter(Boolean).join(" ") || undefined,
  });

export const askSupplierReminderMail = (origin: string, to: string, requestId: string | null, orgName: string, projectName: string) =>
  mail("ask.supplierReminder", to, { orgName, projectName }, requestId ? requestUrl(origin, requestId) : `${origin}${askPaths.request.replace(/\/$/, "")}`, { group: "crew" });

export function askNameReturnedMail(origin: string, to: string, requestId: string, orgName: string, projectName: string, shifts: ShiftLine[]): Mail | null {
  const first = shifts[0];
  if (!first) return null;
  return mail("ask.nameReturned", to, { orgName, projectName, shift: shiftWithDay(first) }, requestUrl(origin, requestId), { group: "crew" });
}

export const askSupplierClosedMail = (origin: string, to: string, requestId: string, orgName: string, projectName: string) =>
  mail("ask.supplierClosed", to, { orgName, projectName }, requestUrl(origin, requestId), { group: "crew" });

// To the company, in the group Uitvraag.

export const askAnswersMail = (origin: string, to: string, projectId: string, projectName: string) =>
  mail("ask.answers", to, { projectName }, projectAskUrl(origin, projectId));

export const askLapsingMail = (origin: string, to: string, projectId: string, projectName: string, name: string, date: string) =>
  mail("ask.lapsing", to, { projectName, name, date: mailDate(date) }, projectTeamUrl(origin, projectId));

export const askLapsingManyMail = (origin: string, to: string, projectId: string, projectName: string, count: number) =>
  mail("ask.lapsingMany", to, { projectName, count: String(count) }, projectTeamUrl(origin, projectId));

/** What ask_mail_rows (0103) gives per notification. */
export interface AskMailRow {
  notification_id: string;
  mail_kind: string;
  to_email: string;
  org_name: string;
  actor_name: string | null;
  person_name: string | null;
  project_id: string;
  project_name: string;
  inquiry_id: string;
  crew_request_id: string | null;
  first_day: string | null;
  last_day: string | null;
  feedback_by: string | null;
  day: string | null;
  preferred: boolean | null;
  shifts: ShiftLine[];
  /** Set by send-ask: the company asks him to share the names of his crew (0133). */
  ask_names?: boolean;
}

/**
 * The mails of the rows. More lapsing answers for one person and project in a run are one mail.ask.lapsingMany; more
 * changed shifts for one person and inquiry in one call are one mail.ask.shiftChanged. Each mail carries the
 * notifications it covers, so each can be marked as mailed.
 */
export function askMails(origin: string, rows: AskMailRow[]): Array<{ mail: Mail; ids: string[] }> {
  const out: Array<{ mail: Mail; ids: string[] }> = [];
  const groups = new Map<string, AskMailRow[]>();
  for (const row of rows) {
    const key = row.mail_kind === "ask.lapsing" ? `lapsing|${row.to_email}|${row.project_id}`
      : row.mail_kind === "ask.shiftChanged" ? `changed|${row.to_email}|${row.inquiry_id}`
      : `one|${row.notification_id}`;
    groups.set(key, [...(groups.get(key) ?? []), row]);
  }
  for (const group of groups.values()) {
    const row = group[0]!;
    const ids = group.map((r) => r.notification_id);
    const m = askMail(origin, row, group);
    if (m) out.push({ mail: m, ids });
  }
  return out;
}

function askMail(origin: string, row: AskMailRow, group: AskMailRow[]): Mail | null {
  const to = row.to_email;
  switch (row.mail_kind) {
    case "ask.shiftChanged":
      return askShiftChangedMail(origin, to, row.inquiry_id, row.org_name, row.project_name, group.flatMap((r) => r.shifts));
    case "ask.notThisTime":
      return askNotThisTimeMail(to, row.org_name, row.project_name, row.shifts);
    case "ask.closed":
      return askClosedMail(to, row.org_name, row.project_name);
    case "ask.lapsed":
      return askLapsedMail(origin, to, row.inquiry_id, row.org_name, row.project_name, row.shifts);
    case "ask.lapsing":
      return group.length > 1
        ? askLapsingManyMail(origin, to, row.project_id, row.project_name, new Set(group.map((r) => r.person_name)).size)
        : askLapsingMail(origin, to, row.project_id, row.project_name, row.person_name ?? "", row.day ?? "");
    case "ask.supplierNew":
      return row.crew_request_id
        ? askSupplierNewMail(origin, to, row.crew_request_id, {
          name: row.actor_name ?? "", orgName: row.org_name, projectName: row.project_name,
          from: row.first_day ?? "", to: row.last_day ?? "", date: row.feedback_by ?? "", preferred: row.preferred === true,
          askNames: row.ask_names === true,
        })
        : null;
    case "ask.nameReturned":
      return row.crew_request_id ? askNameReturnedMail(origin, to, row.crew_request_id, row.org_name, row.project_name, row.shifts) : null;
    case "ask.supplierClosed":
      return row.crew_request_id ? askSupplierClosedMail(origin, to, row.crew_request_id, row.org_name, row.project_name) : null;
    default:
      return null;
  }
}

/** Sends the mails of the rows and marks their notifications as mailed; returns how many went. */
export async function mailAsks(
  rows: AskMailRow[],
  deps: { send: (mail: Mail) => Promise<{ sent: boolean }>; markMailed?: (id: string) => Promise<void> },
  origin: string,
): Promise<number> {
  let sent = 0;
  for (const { mail: m, ids } of askMails(origin, rows)) {
    const result = await deps.send(m).catch(() => ({ sent: false }));
    if (!result.sent) continue;
    sent += 1;
    for (const id of ids) await deps.markMailed?.(id).catch(() => undefined);
  }
  return sent;
}
