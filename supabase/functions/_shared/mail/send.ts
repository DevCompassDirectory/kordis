// Sending a mail through the mail service, Brevo (ARCHITECTUUR 3.7 and 3.23). Every mail gets a row in
// mail_log, also when sending fails. A failed mail never stops what the function was doing. A mail to the
// address of a deleted account (step 2.18) never goes out and gets no row: a safety net next to the database,
// which already leaves such a person out. A mail to the test domain goes into test_mails for the test in
// Playwright to read (step 2.19, ARCHITECTUUR 3.81). No other .invalid address is ever sent.
// Since 3.3 the sender also asks whether the person wants mail of this group (H5, ARCHITECTUUR 3.84): a mail of a
// group he turned off does not go and gets no row. Deadlines, signature requests and mails about the account
// itself always go. A mail that can be turned off gets the link to the preferences at the bottom (H5 8).
// A mail whose group depends on who gets it (Crew leveren or Planning, P.12) carries its group itself.
import type { Db } from "../db.ts";
import { HEADING_MARK, headingHtml, LINKS_MARK, linksHtml, mailText } from "./templates.ts";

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
  /** The group of H5 when it depends on the side that gets it, as with the crew mails (crewMails.ts). */
  group?: MailGroup;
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

/** The domain of the test accounts (ARCHITECTUUR 3.8). */
export const TEST_DOMAIN = "@kordis-proef.invalid";

/** Whether an address is that of a test account. */
export function isTestAddress(address: string): boolean {
  return address.trim().toLowerCase().endsWith(TEST_DOMAIN);
}

/** .invalid is no real domain (RFC 6761): such an address can never get a mail. */
function isInvalidAddress(address: string): boolean {
  return address.trim().toLowerCase().endsWith(".invalid");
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
    if (isInvalidAddress(mail.to)) return { sent: false, error: "address cannot receive mail" };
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

/** The groups of H5 that can be turned off. */
export type MailGroup = "booking" | "dossier" | "network" | "inquiry" | "planning" | "messages" | "crew" | "account";

const groups: Record<string, MailGroup> = {
  "job.accepted": "booking",
  "job.cancelled": "booking",
  "job.declined": "booking",
  "job.message": "booking",
  "job.proposal": "booking",
  "job.withdrew": "booking",
  "dossier.locked": "dossier",
  "document.signed": "dossier",
  "sign.signed": "dossier",
  "sign.declined": "dossier",
  "sign.withdrawn": "dossier",
  "intro.toWorker": "network",
  "intro.fromWorker": "network",
  "intro.accepted": "network",
  "intro.declined": "network",
  "terms.proposed": "network",
  "terms.agreed": "network",
  "terms.signed": "network",
  "terms.ended": "network",
  "connection.ended": "network",
  "inquiry.answers": "inquiry",
  "inquiry.assigned": "inquiry",
  "inquiry.assignedShifts": "inquiry",
  "inquiry.cancelled": "inquiry",
  "inquiry.closed": "inquiry",
  "inquiry.notThisTime": "inquiry",
  // The inquiry of a project (TEKSTEN-MAILS 8c). Versturen and Herinneren to a zzp'er always go: he is asked to answer.
  "ask.lapsed": "inquiry",
  "ask.shiftChanged": "inquiry",
  "ask.notThisTime": "inquiry",
  "ask.closed": "inquiry",
  "ask.answers": "inquiry",
  "ask.lapsing": "inquiry",
  "ask.lapsingMany": "inquiry",
  "ask.approved": "booking",
  "ask.supplierNew": "crew",
  "ask.supplierReminder": "crew",
  "ask.nameReturned": "crew",
  "ask.supplierClosed": "crew",
  "shift.changed": "planning",
  "shift.changedStaff": "planning",
  "shift.removed": "planning",
  "shift.removedStaff": "planning",
  "shift.planned": "planning",
  "shift.added": "planning",
  "shift.confirmed": "planning",
  "shift.proposal": "planning",
  "shift.proposalBack": "planning",
  "shift.proposalAccepted": "planning",
  "shift.proposalDeclined": "planning",
  "shift.timesDeclined": "planning",
  "shift.signedOff": "planning",
  "shift.signedOffMany": "planning",
  "shift.noAnswer": "planning",
  "staff.slotsOpened": "planning",
  "review.ask": "planning",
  "review.askMany": "planning",
  "review.readable": "planning",
  "review.readableMany": "planning",
  "chat.new": "messages",
  "message.new": "messages",
  "message.toOrg": "messages",
  "member.declined": "account",
  "link.requested": "account",
};

/**
 * The group of H5 a mail belongs to, or null for a mail that always goes: a deadline, a request to sign or to
 * answer, and the mails about the account itself (logging in, your data, an invitation).
 */
export function mailGroup(kind: string): MailGroup | null {
  return groups[kind] ?? null;
}

/** The first address of the site, from SITE_ORIGINS, for the links in the footer. Empty outside Deno. */
function defaultOrigin(): string {
  const env = (globalThis as { Deno?: { env: { get(name: string): string | undefined } } }).Deno?.env;
  return (
    (env?.get("SITE_ORIGINS") ?? "")
      .split(",")
      .map((value) => value.trim())
      .find(Boolean) ?? ""
  );
}

/** Equal to settingsNotifications, terms and privacy in src/core/routing/paths.ts; a test keeps them equal. */
export const SETTINGS_PATH = "/instellingen/meldingen";
export const TERMS_PATH = "/voorwaarden";
export const PRIVACY_PATH = "/privacy";

/**
 * The last part of every mail (O.37): the subject as the heading of the card, and under the footer the links
 * Voorwaarden and Privacyverklaring, with Kies welke mails je krijgt for a mail that can be turned off.
 */
export function finishMail(mail: Mail, links: { origin: string; settingsUrl: string }): Mail {
  const list = [
    ...(links.origin
      ? [
          { label: mailText("footer.terms"), url: `${links.origin}${TERMS_PATH}` },
          { label: mailText("footer.privacy"), url: `${links.origin}${PRIVACY_PATH}` },
        ]
      : []),
    ...(links.settingsUrl ? [{ label: mailText("footer.settings"), url: links.settingsUrl }] : []),
  ];
  let html = mail.html.replace(HEADING_MARK, headingHtml(mail.subject));
  const footer = linksHtml(list);
  html = html.includes(LINKS_MARK)
    ? html.replace(LINKS_MARK, footer)
    : html.includes("</body>")
      ? html.replace("</body>", `${footer}</body>`)
      : `${html}${footer}`;
  const text = list.length ? `${mail.text}\n\n${list.map(({ label, url }) => `${label}: ${url}`).join("\n")}` : mail.text;
  return { ...mail, text, html };
}

export interface SenderOptions {
  /** Where the link to the preferences goes. By default the first address of SITE_ORIGINS. */
  settingsUrl?: string;
  /** The address of the site, for Voorwaarden and Privacyverklaring. By default that of settingsUrl, else SITE_ORIGINS. */
  siteOrigin?: string;
}

/** Sends, and writes the row in mail_log. Never throws: a mail is not a reason to stop. */
export function loggedSender(send: SendMail, db: Pick<Db, "insert"> & Partial<Pick<Db, "rpc">>, options: SenderOptions = {}): SendMail {
  const origin = options.siteOrigin ?? (options.settingsUrl !== undefined ? originOf(options.settingsUrl) : defaultOrigin());
  const settingsUrl = options.settingsUrl ?? (origin ? `${origin}${SETTINGS_PATH}` : "");
  return async (original) => {
    // Not sent and not logged: the row would only keep the profile id that is in the address.
    if (isDeletedAddress(original.to)) return { sent: false, error: "deleted account" };
    const group = original.group ?? mailGroup(original.kind);
    if (group && db.rpc) {
      // When asking fails, the mail goes: missing a mail is worse than one too many.
      const wanted = await db.rpc<boolean>("mail_wanted", { p_email: original.to, p_group: group }).catch(() => true);
      if (wanted === false) return { sent: false, error: "turned off" };
    }
    const mail = finishMail(original, { origin, settingsUrl: group ? settingsUrl : "" });
    const result: MailResult = isTestAddress(mail.to)
      ? await db.insert("test_mails", { kind: mail.kind, to_email: mail.to.trim().toLowerCase(), subject: mail.subject, text: mail.text }).then(
          () => ({ sent: true, providerId: "test" }),
          () => ({ sent: false, error: "test mailbox failed" }),
        )
      : await send(mail).catch((error: unknown) => ({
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

function originOf(url: string): string {
  try {
    return url ? new URL(url).origin : "";
  } catch {
    return "";
  }
}
