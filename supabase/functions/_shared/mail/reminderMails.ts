// The mails of the daily reminders (TEKSTEN-MAILS 7, step 3.3, ARCHITECTUUR 3.84). They always come, also when
// someone turned mail off for a group, and say so in the footer. A mail never carries a price or an outcome.
import { countryName, mailDate } from "./jobMails.ts";
import type { Mail } from "./send.ts";
import { mailText, render } from "./templates.ts";

/** Equal to the register in src/core/routing/paths.ts; a test keeps them equal. */
export const reminderPaths = {
  passport: "/paspoort",
  intake: "/paspoort/intake",
  myJob: "/klussen/",
  project: "/projecten/",
  dossiers: "/dossiers",
  abroad: "#buitenland",
  inquiry: "/uitvragen/",
} as const;

export type ReminderKind =
  | "deadline_certificate"
  | "deadline_certificate_other"
  | "deadline_intake"
  | "deadline_abroad"
  | "deadline_abroad_other"
  | "deadline_inquiry"
  | "deadline_response"
  | "deadline_dossier_open";

/** A row of run_reminders: what the recipient himself would see on G3. */
export interface Reminder {
  id: string;
  kind: string;
  email: string | null;
  name: string | null;
  ok: boolean;
  vars: Record<string, string | undefined>;
  target: { bookingId?: string; projectId?: string; inquiryId?: string };
}

const footer = () => [mailText("footer.always"), mailText("footer.what"), mailText("footer.who"), mailText("footer.notYou")];

type Key = "deadline.dossierOpen" | "deadline.certificate" | "deadline.certificateOther" | "deadline.intake" | "deadline.abroad" | "deadline.abroadOther" | "deadline.inquiry" | "job.reminder";

function build(key: Key, to: string, toName: string | null, url: string, values: Record<string, string>, id: string): Mail {
  const { text, html } = render({
    paragraphs: [mailText(key, "body", values)],
    button: { label: mailText(key, "button", values), url },
    footer: footer(),
  });
  return {
    kind: key,
    to,
    ...(toName ? { toName } : {}),
    subject: mailText(key, "subject", values),
    text,
    html,
    subjectTable: "notifications",
    subjectId: id,
  };
}

/** The mail of one reminder, or null when there is nothing to send: no address, no longer allowed, or a kind we do not know. */
export function reminderMail(origin: string, reminder: Reminder): Mail | null {
  if (!reminder.ok || !reminder.email) return null;
  const v = reminder.vars;
  const t = reminder.target;
  const date = v.date ? mailDate(v.date) : "";
  const values: Record<string, string> = {
    certificate: v.certificate ?? "",
    name: v.name ?? "",
    projectName: v.projectName ?? "",
    orgName: v.orgName ?? "",
    inquiryName: v.inquiryName ?? "",
    item: v.item ?? "",
    country: v.countryCode ? countryName(v.countryCode) : "",
    date,
    deadline: date,
  };
  const to = reminder.email;
  const toName = reminder.name;
  switch (reminder.kind as ReminderKind) {
    case "deadline_certificate":
      return build("deadline.certificate", to, toName, `${origin}${reminderPaths.passport}`, values, reminder.id);
    case "deadline_certificate_other":
      return t.projectId
        ? build("deadline.certificateOther", to, toName, `${origin}${reminderPaths.project}${t.projectId}${reminderPaths.dossiers}`, values, reminder.id)
        : null;
    case "deadline_intake":
      return build("deadline.intake", to, toName, `${origin}${reminderPaths.intake}`, values, reminder.id);
    case "deadline_abroad":
      return t.bookingId ? build("deadline.abroad", to, toName, `${origin}${reminderPaths.myJob}${t.bookingId}`, values, reminder.id) : null;
    case "deadline_abroad_other":
      return t.projectId
        ? build("deadline.abroadOther", to, toName, `${origin}${reminderPaths.project}${t.projectId}${reminderPaths.dossiers}${reminderPaths.abroad}`, values, reminder.id)
        : null;
    case "deadline_inquiry":
      return t.inquiryId ? build("deadline.inquiry", to, toName, `${origin}${reminderPaths.inquiry}${t.inquiryId}`, values, reminder.id) : null;
    case "deadline_dossier_open":
      return t.projectId ? build("deadline.dossierOpen", to, toName, `${origin}${reminderPaths.project}${t.projectId}${reminderPaths.dossiers}`, values, reminder.id) : null;
    case "deadline_response":
      return t.bookingId ? build("job.reminder", to, toName, `${origin}${reminderPaths.myJob}${t.bookingId}`, values, reminder.id) : null;
    default:
      return null;
  }
}
