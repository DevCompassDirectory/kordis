// The mails of the chat of a project (J4) and of Berichten (J8), TEKSTEN-MAILS De chat, berichten en de terugblik,
// ARCHITECTUUR 3.110. A mail says that there are messages and opens /berichten/:soort/:id; it never carries the text
// of a message, a price or an outcome. The rows come from conversation_mail_rows (0086), one per notification, only
// for whom the database lets mail: at most one an hour per conversation, not when muted, not when the group
// Berichten is off. The group travels on the mail as well.
import type { Mail } from "./send.ts";
import { mailText, render } from "./templates.ts";

/** Equal to the register in src/core/routing/paths.ts (conversation, /berichten/:soort/:id); a test keeps them equal. */
export const messagePaths = { conversation: "/berichten/" } as const;

export interface ConversationMailRow {
  notification_id: string;
  profile_id: string;
  to_email: string;
  template: "chat.new" | "message.new" | "message.toOrg";
  /** The other side as Berichten names it; for a chat the project. */
  name: string | null;
  /** The business the reader reads for, for {orgName} in message.toOrg. */
  org_name: string | null;
  project_name: string | null;
  soort: "project" | "persoon" | "bedrijf";
  link_id: string;
  mail_group: "messages";
}

const footer = () => [mailText("footer.what"), mailText("footer.who"), mailText("footer.notYou")];

/** The conversation in the app: /berichten/project/:projectId, /berichten/persoon/:id or /berichten/bedrijf/:id. */
export const conversationUrl = (origin: string, soort: ConversationMailRow["soort"], linkId: string) =>
  `${origin}${messagePaths.conversation}${soort}/${linkId}`;

const templates = new Set<string>(["chat.new", "message.new", "message.toOrg"]);

/** The mail of one row, or null for a row this file does not know. */
export function conversationMail(origin: string, row: ConversationMailRow): Mail | null {
  if (!templates.has(row.template) || !row.link_id || !row.to_email) return null;
  const key = row.template;
  const values = { name: row.name ?? "", orgName: row.org_name ?? "", projectName: row.project_name ?? row.name ?? "" };
  const { text, html } = render({
    paragraphs: [mailText(key, "body", values)],
    button: { label: mailText(key, "button", values), url: conversationUrl(origin, row.soort, row.link_id) },
    footer: footer(),
  });
  return {
    kind: key,
    to: row.to_email,
    subject: mailText(key, "subject", values),
    text,
    html,
    subjectTable: "conversations",
    group: row.mail_group ?? "messages",
  };
}
