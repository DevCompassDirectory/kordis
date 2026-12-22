// The mails of a job (TEKSTEN-MAILS 3, E6, D2, ARCHITECTUUR 3.67). A mail never carries an outcome or a
// price. The link to D2 is the only place the token travels.
import type { Mail } from "./send.ts";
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

export function jobInviteMail(origin: string, to: string, token: string, job: JobInvite): Mail {
  const values = {
    name: job.name,
    orgName: job.orgName,
    projectName: job.projectName,
    from: mailDate(job.from),
    to: mailDate(job.to),
    deadline: mailDate(job.deadline),
  };
  const { text, html } = render({
    paragraphs: [mailText("job.invite", "body", values)],
    button: { label: mailText("job.invite", "button", values), url: `${origin}${jobPaths.job}${token}` },
    footer: footer(),
  });
  return { kind: "job.invite", to, subject: mailText("job.invite", "subject", values), text, html };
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
