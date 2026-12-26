// The mails of the terugblik (J9, TEKSTEN-MAILS De chat, berichten en de terugblik). A mail says that there is a
// terugblik to give or to read, and opens /terugblik/:id, or /terugblik when it stands for more jobs. It never
// carries what anyone chose or wrote, a dossier, an outcome or a price. The rows come from review_mail_rows (0090),
// one per notification. The group is Planning (H5), as notification_group says for review_%.
import { mailDate } from "./jobMails.ts";
import type { Mail, SendMail } from "./send.ts";
import { mailText, render } from "./templates.ts";

/** Equal to the register in src/core/routing/paths.ts (reviews /terugblik, review /terugblik/:id). */
export const reviewPaths = { reviews: "/terugblik", review: "/terugblik/" } as const;

export interface ReviewMailRow {
  notification_id: string;
  kind: "review_ask" | "review_readable";
  profile_id: string;
  to_email: string;
  booking_id: string;
  /** The other side of the job: the company for the zzp'er, the zzp'er for the company. */
  name: string | null;
  project_name: string | null;
  /** The day the term ends (review_until). */
  until: string | null;
  /** The notifications this mail stands for; with readable more than one is readableMany. */
  bundle_ids: string[] | null;
}

type ReviewKey = "review.ask" | "review.askMany" | "review.readable" | "review.readableMany";

const footer = () => [mailText("footer.what"), mailText("footer.who"), mailText("footer.notYou")];

function mail(key: ReviewKey, to: string, url: string, values: Record<string, string>, subjectId: string): Mail {
  const { text, html } = render({
    paragraphs: [mailText(key, "body", values)],
    button: { label: mailText(key, "button", values), url },
    footer: footer(),
  });
  return {
    kind: key,
    to,
    subject: mailText(key, "subject", values),
    text,
    html,
    subjectTable: "notifications",
    subjectId,
    group: "planning",
  };
}

/** One mail to send, with the notifications it stands for. */
export interface ReviewMail {
  mail: Mail;
  ids: string[];
}

/**
 * The mails of the rows: per person the asks of this batch together (askMany when more than one), and per
 * readable row one mail (readableMany when it stands for more than one).
 */
export function reviewMails(origin: string, rows: ReviewMailRow[]): ReviewMail[] {
  const out: ReviewMail[] = [];
  const asks = new Map<string, ReviewMailRow[]>();
  for (const row of rows) {
    if (!row.to_email || !row.booking_id) continue;
    if (row.kind === "review_ask") {
      const list = asks.get(row.profile_id) ?? [];
      list.push(row);
      asks.set(row.profile_id, list);
    } else if (row.kind === "review_readable") {
      const ids = row.bundle_ids?.length ? row.bundle_ids : [row.notification_id];
      out.push(
        ids.length > 1
          ? { mail: mail("review.readableMany", row.to_email, `${origin}${reviewPaths.reviews}`, { count: String(ids.length) }, row.notification_id), ids }
          : {
              mail: mail("review.readable", row.to_email, `${origin}${reviewPaths.review}${row.booking_id}`,
                { name: row.name ?? "", projectName: row.project_name ?? "" }, row.notification_id),
              ids,
            },
      );
    }
  }
  for (const list of asks.values()) {
    const first = list[0]!;
    const ids = list.map((row) => row.notification_id);
    out.push(
      list.length > 1
        ? { mail: mail("review.askMany", first.to_email, `${origin}${reviewPaths.reviews}`, { count: String(list.length) }, first.notification_id), ids }
        : {
            mail: mail("review.ask", first.to_email, `${origin}${reviewPaths.review}${first.booking_id}`, {
              name: first.name ?? "",
              projectName: first.project_name ?? "",
              date: first.until ? mailDate(first.until) : "",
            }, first.notification_id),
            ids,
          },
    );
  }
  return out;
}

export interface ReviewMailDeps {
  send: SendMail;
  reviewRows: (ids: string[]) => Promise<ReviewMailRow[]>;
  markMailed?: (notificationId: string) => Promise<void>;
}

/** Mails the notifications of the terugblik and marks each that went; returns how many went and how many failed. */
export async function mailReviews(ids: string[], deps: ReviewMailDeps, origin: string): Promise<{ sent: number; failed: number }> {
  if (ids.length === 0) return { sent: 0, failed: 0 };
  const rows = await deps.reviewRows(ids).catch(() => [] as ReviewMailRow[]);
  let sent = 0;
  let failed = 0;
  for (const { mail: m, ids: stands } of reviewMails(origin, rows)) {
    const result = await deps.send(m).catch(() => ({ sent: false }));
    if (!result.sent) {
      failed += 1;
      continue;
    }
    sent += 1;
    for (const id of stands) await deps.markMailed?.(id).catch(() => undefined);
  }
  return { sent, failed };
}
