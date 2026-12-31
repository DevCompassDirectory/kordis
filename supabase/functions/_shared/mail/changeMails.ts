// A change of the planning (TEKSTEN-MAILS 8b, O.47b, ARCHITECTUUR 3.185): one mail per person with everything that
// changes for them. The rows come from change_schedule (0124), one per person and shift. Never a price or an outcome.
import { myAskUrl, requestUrl } from "./askMails.ts";
import { mailDate, myJobUrl } from "./jobMails.ts";
import { planningPaths, type ShiftLine, shiftRow, shiftRows } from "./planningMails.ts";
import type { Mail, MailGroup } from "./send.ts";
import { mailText, render } from "./templates.ts";

/** In the order of what matters most to someone who is in more than one. */
const groups = ["worker", "invited", "crew", "staff", "yes", "open", "no"] as const;
export type ChangeGroup = (typeof groups)[number];

export interface ChangeRow {
  group: ChangeGroup;
  /** One address, or those of the managers of a supplier. */
  emails: string[];
  bookingId: string | null;
  inquiryId: string | null;
  requestId: string | null;
  hasAccount: boolean;
  /** Nothing of the job is left. */
  last: boolean;
  was: ShiftLine;
  /** Null: the shift drops. */
  becomes: ShiftLine | null;
}

export interface Change {
  orgName: string;
  projectName: string;
  note: string;
  people: ChangeRow[];
}

const movedKey = {
  worker: "change.ask", invited: "change.invited", crew: "change.crew", staff: "change.staff",
  yes: "change.askYes", open: "change.askOpen", no: "change.askNo",
} as const;
const droppedKey = {
  worker: "change.dropped.worker", invited: "change.dropped.worker", crew: "change.dropped.crew", staff: "change.dropped.staff",
  yes: "change.dropped.asked", open: "change.dropped.asked", no: "change.dropped.asked",
} as const;
/** What someone can turn off when a shift drops (H5). A mail that asks for an answer always goes. */
const droppedGroup: Record<ChangeGroup, MailGroup> = {
  worker: "planning", invited: "planning", staff: "planning", crew: "crew", yes: "inquiry", open: "inquiry", no: "inquiry",
};

const isAsked = (row: ChangeRow) => row.group === "yes" || row.group === "open" || row.group === "no";

function urlOf(origin: string, row: ChangeRow): string | null {
  if (row.group === "staff") return `${origin}${planningPaths.agenda}`;
  if (row.requestId) return requestUrl(origin, row.requestId);
  if (row.inquiryId) return myAskUrl(origin, row.inquiryId);
  return row.bookingId && row.hasAccount ? myJobUrl(origin, row.bookingId) : null;
}

const dated = (l: ShiftLine) => `${mailDate(l.day)}: ${shiftRow(l.name, l.start, l.end, l.nextDay)}`;

function changeMail(origin: string, to: string, rows: ChangeRow[], change: Change): Mail {
  const first = [...rows].sort((a, b) => groups.indexOf(a.group) - groups.indexOf(b.group))[0]!;
  const values = { orgName: change.orgName, projectName: change.projectName };
  // The same shift once, also for a supplier with several people on it.
  const lines = [...new Map(rows.map((r) => [JSON.stringify([r.was, r.becomes]), r])).values()];
  const moved = lines.some((l) => l.becomes);
  const cancelled = first.last;
  const head = cancelled ? "change.cancelled" : moved ? movedKey[first.group] : lines.length > 1 ? "change.droppedMany" : "change.dropped";
  const foot = !cancelled && !moved ? droppedKey[first.group] : null;
  const url = urlOf(origin, first);
  const group = cancelled ? "booking" : !moved ? droppedGroup[first.group] : first.group === "staff" ? "planning" : undefined;
  const { text, html } = render({
    paragraphs: [
      mailText(head, "body", values),
      ...(foot ? [mailText(foot, "body", values)] : []),
      ...(change.note ? [mailText("change.note", "body", { ...values, note: change.note })] : []),
      ...(moved && !url ? [mailText("change.invited.link")] : []),
    ],
    rows: moved
      ? lines.flatMap((l): Array<[string, string]> => [
          [mailText("shift.field.was"), dated(l.was)],
          ...(l.becomes ? [[mailText("shift.field.becomes"), dated(l.becomes)] as [string, string]] : []),
        ])
      : shiftRows(lines.map((l) => l.was)),
    ...(url ? { button: { label: mailText(foot ?? head, "button", values), url } } : {}),
    ...(moved && !isAsked(first) && rows.some(isAsked) ? { underButton: [mailText("change.alsoAsked")] } : {}),
    footer: [mailText("footer.what"), mailText("footer.who"), mailText("footer.notYou")],
  });
  return { kind: head, to, subject: mailText(head, "subject", values), text, html, ...(group ? { group } : {}) };
}

/** One mail per address. */
export function changeMails(origin: string, change: Change): Mail[] {
  const byEmail = new Map<string, ChangeRow[]>();
  for (const row of change.people) {
    for (const email of row.emails) byEmail.set(email, [...(byEmail.get(email) ?? []), row]);
  }
  return [...byEmail].map(([to, rows]) => changeMail(origin, to, rows, change));
}
