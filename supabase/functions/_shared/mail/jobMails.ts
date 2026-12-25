// The mails of a job (TEKSTEN-MAILS 3, E6, D2, ARCHITECTUUR 3.67). A mail never carries an outcome or a
// price. The link to D2 is the only place the token travels.
import type { Mail } from "./send.ts";
import texts from "./nl.json" with { type: "json" };
import { mailText, render } from "./templates.ts";

/** Equal to the register in src/core/routing/paths.ts; a test keeps them equal. */
export const jobPaths = { job: "/klus/", myJob: "/klussen/", project: "/projecten/", people: "/mensen" } as const;

const footer = () => [mailText("footer.what"), mailText("footer.who"), mailText("footer.notYou")];

/** A day as the reader says it: 3 maart 2027. A moment in the time of the Netherlands. */
export function mailDate(value: string): string {
  const day = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T12:00:00Z`) : new Date(value);
  return new Intl.DateTimeFormat("nl-NL", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Amsterdam" }).format(day);
}

export interface JobInvite {
  name: string;
  orgName: string;
  projectName: string;
  from: string;
  to: string;
  deadline: string;
}

/**
 * The invitation to a job. With shifts (from Inhuur, J2) it is mail.job.inviteShifts, with a line per shift under
 * the text; without, mail.job.invite (TEKSTEN-MAILS 8b).
 */
export function jobInviteMail(origin: string, to: string, token: string, job: JobInvite, shiftRows: Array<[string, string]> = []): Mail {
  const key = shiftRows.length > 0 ? "job.inviteShifts" : "job.invite";
  const values = {
    name: job.name,
    orgName: job.orgName,
    projectName: job.projectName,
    from: mailDate(job.from),
    to: mailDate(job.to),
    deadline: mailDate(job.deadline),
  };
  const { text, html } = render({
    paragraphs: [mailText(key, "body", values)],
    ...(shiftRows.length > 0 ? { rows: shiftRows } : {}),
    button: { label: mailText(key, "button", values), url: `${origin}${jobPaths.job}${token}` },
    footer: footer(),
  });
  return { kind: key, to, subject: mailText(key, "subject", values), text, html };
}

type AnswerKey = "job.accepted" | "job.declined" | "job.proposal";

function answer(key: AnswerKey, to: string, url: string, values: Record<string, string>): Mail {
  const { text, html } = render({
    paragraphs: [mailText(key, "body", values)],
    button: { label: mailText(key, "button", values), url },
    footer: footer(),
  });
  return { kind: key, to, subject: mailText(key, "subject", values), text, html };
}

/** The tab Mensen of the project, where the company sees the job. */
export const projectPeopleUrl = (origin: string, projectId: string) => `${origin}${jobPaths.project}${projectId}${jobPaths.people}`;

/** To the company: he accepted the job and its terms. */
export const jobAcceptedMail = (origin: string, to: string, projectId: string, name: string, projectName: string) =>
  answer("job.accepted", to, projectPeopleUrl(origin, projectId), { name, projectName });

/** To the company: he does not do this job. The reason stays in Kordis. */
export const jobDeclinedMail = (origin: string, to: string, projectId: string, name: string, projectName: string) =>
  answer("job.declined", to, projectPeopleUrl(origin, projectId), { name, projectName });

/** A proposal of other terms: to the company at its project, or to the zzp'er at his job. Never the terms. */
export const jobProposalMail = (origin: string, to: string, url: string, name: string, projectName: string) =>
  answer("job.proposal", to, url, { name, projectName });

/** The job of the zzp'er in the app (F4). */
export const myJobUrl = (origin: string, bookingId: string) => `${origin}${jobPaths.myJob}${bookingId}`;

type NoticeKey = "job.reminder" | "job.remindTodo" | "job.cancelled" | "job.withdrew" | "job.message";

function notice(key: NoticeKey, to: string, url: string, values: Record<string, string>): Mail {
  const { text, html } = render({
    paragraphs: [mailText(key, "body", values)],
    button: { label: mailText(key, "button", values), url },
    footer: footer(),
  });
  return { kind: key, to, subject: mailText(key, "subject", values), text, html };
}

/** Herinner, invited: a new link to D2, with the end of the time to answer. */
export const jobReminderMail = (origin: string, to: string, token: string, orgName: string, projectName: string, deadline: string) =>
  notice("job.reminder", to, `${origin}${jobPaths.job}${token}`, { orgName, projectName, deadline: deadline ? mailDate(deadline) : "" });

/** Herinner, accepted: a certificate or the intake is missing. What, stands on F4. */
export const jobRemindTodoMail = (origin: string, to: string, bookingId: string, orgName: string, projectName: string) =>
  notice("job.remindTodo", to, myJobUrl(origin, bookingId), { orgName, projectName });

/** The company cancelled. The reason stands on the page, not in the mail. */
export const jobCancelledMail = (origin: string, to: string, url: string, orgName: string, projectName: string) =>
  notice("job.cancelled", to, url, { orgName, projectName });

/** The zzp'er cannot after all. His message stands at the job. */
export const jobWithdrewMail = (origin: string, to: string, projectId: string, name: string, projectName: string) =>
  notice("job.withdrew", to, projectPeopleUrl(origin, projectId), { name, projectName });

/** A new message at a job. Never the text. */
export const jobMessageMail = (to: string, url: string, name: string, projectName: string) =>
  notice("job.message", to, url, { name, projectName });

/** Herinner (E4.3): an item abroad that still has to be submitted. The link goes to F4, signed in. */
export function abroadReminderMail(origin: string, to: string, item: AbroadItem): Mail {
  const values = {
    item: item.item,
    country: countryName(item.countryCode),
    date: mailDate(item.dueOn),
    projectName: item.projectName,
  };
  const { text, html } = render({
    paragraphs: [mailText("deadline.abroad", "body", values)],
    button: { label: mailText("deadline.abroad", "button", values), url: `${origin}${jobPaths.myJob}${item.bookingId}` },
    footer: footer(),
  });
  return { kind: "deadline.abroad", to, subject: mailText("deadline.abroad", "subject", values), text, html };
}

export interface AbroadItem {
  item: string;
  countryCode: string;
  dueOn: string;
  projectName: string;
  bookingId: string;
}

/** The name of a work country, from the same texts as the app (common.country.*). */
export function countryName(code: string): string {
  const key = `common.country.${code.toLowerCase()}` as keyof typeof texts.shared;
  return texts.shared[key] ?? code;
}
