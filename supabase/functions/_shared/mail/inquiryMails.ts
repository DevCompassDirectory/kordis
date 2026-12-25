// The mails of an inquiry (TEKSTEN-MAILS 6, E14, E15, F8, D4, ARCHITECTUUR 3.76). A mail never carries an
// outcome other than the one it is about, never a price and never who else got the inquiry. The link to D4
// is the only place the token travels; the other mails go to the inquiry in the app (F8) or to E15.
import { mailDate } from "./jobMails.ts";
import { type ShiftLine, shiftRows } from "./planningMails.ts";
import type { Mail } from "./send.ts";
import { mailText, render } from "./templates.ts";

/** Equal to the register in src/core/routing/paths.ts; a test keeps them equal. */
export const inquiryPaths = { link: "/uitvraag/", mine: "/mijn-uitvragen/", company: "/uitvragen/", myJob: "/klussen/" } as const;

type InquiryKey =
  | "inquiry.received"
  | "inquiry.receivedShifts"
  | "inquiry.reminder"
  | "inquiry.answers"
  | "inquiry.assigned"
  | "inquiry.assignedShifts"
  | "inquiry.notThisTime"
  | "inquiry.closed"
  | "inquiry.cancelled";

const footer = () => [mailText("footer.what"), mailText("footer.who"), mailText("footer.notYou")];

function mail(key: InquiryKey, to: string, values: Record<string, string>, url: string | null, rows: Array<[string, string]> = []): Mail {
  const { text, html } = render({
    paragraphs: [mailText(key, "body", values)],
    ...(rows.length > 0 ? { rows } : {}),
    ...(url ? { button: { label: mailText(key, "button", values), url } } : {}),
    footer: footer(),
  });
  return { kind: key, to, subject: mailText(key, "subject", values), text, html };
}

export const myInquiryUrl = (origin: string, inquiryId: string) => `${origin}${inquiryPaths.mine}${inquiryId}`;

/** To the zzp'er: a list of projects to answer, with the link to D4. */
export const inquiryReceivedMail = (origin: string, to: string, token: string, v: { name: string; orgName: string; count: number; date: string }) =>
  mail("inquiry.received", to, { name: v.name, orgName: v.orgName, count: String(v.count), date: mailDate(v.date) },
       `${origin}${inquiryPaths.link}${token}`);

/** {projects}: the names of the projects, with en between the last two (TEKSTEN-MAILS 8b). */
export const projectList = (names: string[]) => new Intl.ListFormat("nl-NL", { type: "conjunction" }).format(names);

/** To the zzp'er, an inquiry per shift: the names of his projects, with the link to D4. */
export const inquiryReceivedShiftsMail = (origin: string, to: string, token: string, v: { name: string; orgName: string; projects: string[]; date: string }) =>
  mail("inquiry.receivedShifts", to, { name: v.name, orgName: v.orgName, projects: projectList(v.projects), date: mailDate(v.date) },
       `${origin}${inquiryPaths.link}${token}`);

/** Herinner wie nog niet antwoordde: to the inquiry in the app. */
export const inquiryReminderMail = (origin: string, to: string, inquiryId: string, orgName: string, date: string) =>
  mail("inquiry.reminder", to, { orgName, date: mailDate(date) }, myInquiryUrl(origin, inquiryId));

/** To the company, at most once a day: how many new answers, never what they are. */
export const inquiryAnswersMail = (origin: string, to: string, inquiryId: string, count: number, inquiryName: string) =>
  mail("inquiry.answers", to, { count: String(count), inquiryName }, `${origin}${inquiryPaths.company}${inquiryId}`);

/** Assigned within the term: his yes was his consent, the job is there (F4). */
export const inquiryAssignedMail = (origin: string, to: string, bookingId: string, orgName: string, projectName: string) =>
  mail("inquiry.assigned", to, { orgName, projectName }, `${origin}${inquiryPaths.myJob}${bookingId}`);

/** Assigned on shifts within the term: the job is there, with a line per shift he got (F4). */
export const inquiryAssignedShiftsMail = (origin: string, to: string, bookingId: string, orgName: string, projectName: string, shifts: ShiftLine[]) =>
  mail("inquiry.assignedShifts", to, { orgName, projectName }, `${origin}${inquiryPaths.myJob}${bookingId}`, shiftRows(shifts));

/** Dit keer niet: no button, nothing to do. */
export const inquiryNotThisTimeMail = (to: string, orgName: string, projectName: string) =>
  mail("inquiry.notThisTime", to, { orgName, projectName }, null);

/** Closed: his days are free where he was not assigned. */
export const inquiryClosedMail = (origin: string, to: string, inquiryId: string, orgName: string) =>
  mail("inquiry.closed", to, { orgName }, myInquiryUrl(origin, inquiryId));

/** Withdrawn: the inquiry lapses, jobs already assigned stay. */
export const inquiryCancelledMail = (to: string, orgName: string) => mail("inquiry.cancelled", to, { orgName }, null);
