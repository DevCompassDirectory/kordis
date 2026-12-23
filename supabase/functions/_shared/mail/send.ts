// Sending a mail through the mail service, Brevo (ARCHITECTUUR 3.7 and 3.23). Every mail gets a row in
// mail_log, also when sending fails. A failed mail never stops what the function was doing. A mail to the
// address of a deleted account (step 2.18) never goes out and gets no row: a safety net next to the database,
// which already leaves such a person out.
import type { Db } from "../db.ts";

export interface Mail {
  kind: string;
  to: string;
  toName?: string;
  replyTo?: string;
  subject: string;
  text: string;
  html: string;
  subjectTable?: string;
  subjectId?: string;
}

export interface MailResult {
  sent: boolean;
  providerId?: string;
  error?: string;
}

export type SendMail = (mail: Mail) => Promise<MailResult>;

/** The domain the database gives the address of a deleted profile (delete_account_data, migration 0059). */
export const DELETED_DOMAIN = "@verwijderd.invalid";

/** Whether an address is that of a deleted account. */
export function isDeletedAddress(address: string): boolean {
  return address.trim().toLowerCase().endsWith(DELETED_DOMAIN);
}

/** `Kordis <hallo@example.nl>` or a bare address. */
export function parseSender(value: string): { name: string; email: string } | null {
  const match = /^\s*(.*?)\s*<([^>]+)>\s*$/.exec(value);
  if (match) return { name: match[1] || "Kordis", email: match[2]!.trim() };
  return value.includes("@") ? { name: "Kordis", email: value.trim() } : null;
}

/** Sends through the transactional API of Brevo. Without a key or a sender it does not send. */
export function brevoSender(apiKey: string | undefined, from: string | undefined, doFetch: typeof fetch = fetch): SendMail {
  return async (mail) => {
    const sender = from ? parseSender(from) : null;
    if (isDeletedAddress(mail.to)) return { sent: false, error: "deleted account" };
    if (!apiKey || !sender) return { sent: false, error: "mail service not configured" };
    try {
      const response = await doFetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: { "api-key": apiKey, "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          sender,
          to: [{ email: mail.to, ...(mail.toName ? { name: mail.toName } : {}) }],
          ...(mail.replyTo ? { replyTo: { email: mail.replyTo } } : {}),
          subject: mail.subject,
          textContent: mail.text,
          htmlContent: mail.html,
          tags: [mail.kind],
        }),
      });
      if (!response.ok) return { sent: false, error: `mail service ${response.status}` };
      const body = (await response.json().catch(() => ({}))) as { messageId?: string };
      return { sent: true, providerId: body.messageId };
    } catch (error) {
      return { sent: false, error: error instanceof Error ? error.message : "mail service unreachable" };
    }
  };
}

/** Sends, and writes the row in mail_log. Never throws: a mail is not a reason to stop. */
export function loggedSender(send: SendMail, db: Pick<Db, "insert">): SendMail {
  return async (mail) => {
    // Not sent and not logged: the row would only keep the profile id that is in the address.
    if (isDeletedAddress(mail.to)) return { sent: false, error: "deleted account" };
    const result: MailResult = await send(mail).catch((error: unknown) => ({
      sent: false,
      error: error instanceof Error ? error.message : "mail failed",
    }));
    await db
      .insert("mail_log", {
        kind: mail.kind,
        to_email: mail.to,
        subject_table: mail.subjectTable ?? null,
        subject_id: mail.subjectId ?? null,
        status: result.sent ? "sent" : "failed",
        provider_id: result.providerId ?? null,
        error: result.error ?? null,
      })
      .catch(() => undefined);
    return result;
  };
}
