// The mails of a crew supplier, its agreement and its requests (TEKSTEN-MAILS 8, Crew leveren, J10 to J13,
// ARCHITECTUUR 3.107 and 3.108). A mail says that something lies ready and the button opens the page of whoever
// gets it. Never a price, a surcharge, a message, whether someone is in service or a zzp'er, and no name of a
// crewlid to the company. The rows come from crew_mail_rows (0083) and crew_request_mail_rows (0084), one per
// notification, with the group of the preferences per side: Crew leveren for the supplier, Planning for the company
// that hires and for a crewlid in service (H5).
// mail.crew.supplierInvite is not sent during the pilot (J10 5): there is no link page for it yet. A zzp'er as
// crewlid (P.13b, 0085): his yes (mail.crew.jobAccepted), his no on the job (mail.crew.jobDeclined) and on new times (mail.crew.timesDeclined) go to
// the supplier with the button to the request; what goes to him comes from planning_mail_rows.
import { mailDate } from "./jobMails.ts";
import { type ShiftLine, shiftRow, shiftRows } from "./planningMails.ts";
import type { Mail, MailGroup } from "./send.ts";
import { mailText, render } from "./templates.ts";

/**
 * Equal to src/core/routing/paths.ts; a test keeps them equal: networkSuppliers (J10), crewRequest (J12, built as
 * request + id), projectTeam (J2, built as projects + id + team) and agenda (G1).
 */
export const crewPaths = {
  agreements: "/netwerk/afspraken",
  request: "/aanvragen/",
  projects: "/projecten/",
  team: "/team",
  agenda: "/agenda",
} as const;

/** The query of J10: the tab of the supplier and the open agreement (ARCHITECTUUR 3.107). */
export const crewQuery = { tab: "tab", clients: "opdrachtgevers", agreement: "afspraak" } as const;

export interface CrewMailRow {
  notification_id: string;
  kind: string;
  to_email: string;
  audience: "hiring" | "supplier";
  group: "planning" | "crew";
  /** Always the other business. */
  org_name: string | null;
  /** {name}: who did it, null for the reminder a month before. */
  actor_name: string | null;
  /** {date}: the first day of a confirmed agreement, the last day of one that ends. */
  date: string | null;
  supplier_connection_id: string | null;
  agreement_id: string | null;
}

type CrewKey =
  | "crew.supplierAdded"
  | "crew.supplierAccepted"
  | "crew.agreementProposed"
  | "crew.agreementCounter"
  | "crew.agreementConfirmed"
  | "crew.agreementEnding";

const footer = () => [mailText("footer.what"), mailText("footer.who"), mailText("footer.notYou")];

/** J10 as the receiving side sees it: Mijn opdrachtgevers for the supplier, with the agreement open when there is one. */
export function crewUrl(origin: string, audience: CrewMailRow["audience"], agreementId: string | null): string {
  const query = new URLSearchParams();
  if (audience === "supplier") query.set(crewQuery.tab, crewQuery.clients);
  if (agreementId) query.set(crewQuery.agreement, agreementId);
  const search = query.toString();
  return `${origin}${crewPaths.agreements}${search ? `?${search}` : ""}`;
}

function build(key: CrewKey, row: CrewMailRow, url: string, values: Record<string, string>): Mail {
  const { text, html } = render({
    paragraphs: [mailText(key, "body", values)],
    button: { label: mailText(key, "button", values), url },
    footer: footer(),
  });
  return {
    kind: key,
    to: row.to_email,
    subject: mailText(key, "subject", values),
    text,
    html,
    group: row.group satisfies MailGroup,
    subjectTable: "notifications",
    subjectId: row.notification_id,
  };
}

/** The keys that need {name}, and the ones that need {date}: without it there is no mail. */
const keyOf: Record<string, { key: CrewKey; needs?: "name" | "date" }> = {
  supplier_added: { key: "crew.supplierAdded", needs: "name" },
  supplier_accepted: { key: "crew.supplierAccepted", needs: "name" },
  supplier_proposed: { key: "crew.agreementProposed", needs: "name" },
  supplier_countered: { key: "crew.agreementCounter" },
  supplier_confirmed: { key: "crew.agreementConfirmed", needs: "date" },
  supplier_ending: { key: "crew.agreementEnding", needs: "date" },
};

/** The mail for one notification of a relation or an agreement, or null when this kind has no mail. */
export function crewMail(origin: string, row: CrewMailRow): Mail | null {
  const entry = keyOf[row.kind];
  if (!entry || !row.org_name || !row.to_email) return null;
  if (entry.needs === "name" && !row.actor_name) return null;
  if (entry.needs === "date" && !row.date) return null;
  const values = { orgName: row.org_name, name: row.actor_name ?? "", date: row.date ? mailDate(row.date) : "" };
  return build(entry.key, row, crewUrl(origin, row.audience, row.agreement_id), values);
}

/** A shift under a mail of a request: as in Planning, with the times before the change when there are any. */
export interface CrewShiftLine extends ShiftLine {
  /** The day it was on (0124). */
  wasDay?: string | null;
  wasStart?: string | null;
  wasEnd?: string | null;
  wasNextDay?: boolean | null;
}

export interface CrewRequestMailRow {
  notification_id: string;
  /** The other notifications this mail stands for (bundleSignedOff); marked as mailed with it. */
  bundled_ids?: string[];
  kind: string;
  to_email: string;
  /** supplier: J12; hiring: Inhuur (J2); staff: a crewlid in service, his agenda (G1). */
  audience: "supplier" | "hiring" | "staff";
  group: "planning" | "crew";
  /** The company for the supplier, the supplier for the company and for a crewlid in service. */
  org_name: string | null;
  /** {name} of mail.crew.requestNew: who sent the request. */
  actor_name: string | null;
  /** {name} of mail.crew.signedOff: the crewlid who signed off. Only to the supplier. */
  person_name: string | null;
  project_id: string;
  project_name: string;
  crew_request_id: string | null;
  /** The company asks the supplier to share the names of his crew (0133): a sentence in crew.requestMore. */
  ask_names?: boolean;
  first_day: string | null;
  last_day: string | null;
  shifts: CrewShiftLine[] | null;
}

type CrewRequestKey =
  | "crew.requestNew"
  | "crew.requestMore"
  | "crew.shiftChanged"
  | "crew.slotCancelled"
  | "crew.requestCancelled"
  | "crew.signedOff"
  | "crew.signedOffMany"
  | "crew.names"
  | "crew.notSupplied"
  | "crew.requestDeclined"
  | "crew.jobDeclined"
  | "crew.timesDeclined"
  | "shift.signedOffCrew"
  | "shift.planned"
  | "shift.changedStaff"
  | "shift.removedStaff";

/** {shift} in a text: the name with the day, as in opbouw op 3 maart (as in the mails of Planning). */
const shiftOnDay = (line: ShiftLine) => `${line.name} op ${mailDate(line.day).replace(/ \d{4}$/, "")}`;

/** The shift as a row: the day, then the name and the times. */
const dayRow = (line: ShiftLine): [string, string] => [mailDate(line.day), shiftRow(line.name, line.start, line.end, line.nextDay)];

/** Where the button goes: the request (J12), Inhuur of the project (J2) or the agenda (G1). */
export function crewRequestUrl(origin: string, row: Pick<CrewRequestMailRow, "audience" | "crew_request_id" | "project_id">): string | null {
  switch (row.audience) {
    case "supplier":
      return row.crew_request_id ? `${origin}${crewPaths.request}${row.crew_request_id}` : null;
    case "hiring":
      return row.project_id ? `${origin}${crewPaths.projects}${row.project_id}${crewPaths.team}` : null;
    case "staff":
      return `${origin}${crewPaths.agenda}`;
  }
}

function buildRequest(
  key: CrewRequestKey,
  row: CrewRequestMailRow,
  url: string,
  values: Record<string, string>,
  rows: Array<[string, string]> = [],
  paragraphs: string[] = [],
): Mail {
  const { text, html } = render({
    paragraphs: [mailText(key, "body", values), ...paragraphs],
    rows,
    button: { label: mailText(key, "button", values), url },
    footer: footer(),
  });
  return {
    kind: key,
    to: row.to_email,
    subject: mailText(key, "subject", values),
    text,
    html,
    group: row.group satisfies MailGroup,
    subjectTable: "notifications",
    subjectId: row.notification_id,
  };
}

/** The kinds per side: a kind that reaches the wrong side has no mail. */
const sideOf: Record<string, CrewRequestMailRow["audience"]> = {
  crew_request_received: "supplier",
  crew_request_more: "supplier",
  crew_request_shift_changed: "supplier",
  crew_request_slot_cancelled: "supplier",
  crew_request_cancelled: "supplier",
  shift_signed_off: "supplier",
  job_declined: "supplier",
  shift_times_declined: "supplier",
  crew_request_names: "hiring",
  crew_request_new_name: "hiring",
  crew_request_unfilled: "hiring",
  crew_request_declined: "hiring",
  shift_signed_off_crew: "hiring",
  shift_planned: "staff",
  shift_changed: "staff",
  shift_removed: "staff",
};

/**
 * A crewlid who signs off for more shifts of a request in one go is one mail per recipient, not one per shift
 * (TEKSTEN-MAILS 0, rule 11): the rows of shift_signed_off to the supplier with the same address, request and name
 * become one, with the shifts in order. The other rows are not sent; their ids go along to be marked.
 */
export function bundleSignedOff(rows: CrewRequestMailRow[]): CrewRequestMailRow[] {
  const out: CrewRequestMailRow[] = [];
  const seen = new Map<string, CrewRequestMailRow>();
  for (const row of rows) {
    if (row.kind !== "shift_signed_off" || row.audience !== "supplier" || !row.crew_request_id || !row.person_name) {
      out.push(row);
      continue;
    }
    const key = `${row.to_email}|${row.crew_request_id}|${row.person_name}`;
    const found = seen.get(key);
    if (!found) {
      const copy = { ...row, shifts: [...(row.shifts ?? [])], bundled_ids: [] };
      seen.set(key, copy);
      out.push(copy);
      continue;
    }
    found.bundled_ids!.push(row.notification_id);
    found.shifts = [...(found.shifts ?? []), ...(row.shifts ?? [])].sort((a, b) => `${a.day} ${a.start}`.localeCompare(`${b.day} ${b.start}`));
  }
  return out;
}

/** The mail for one notification of a request, or null when this kind has no mail or lacks what it needs. */
export function crewRequestMail(origin: string, row: CrewRequestMailRow): Mail | null {
  if (!row.to_email || !row.org_name || sideOf[row.kind] !== row.audience) return null;
  const url = crewRequestUrl(origin, row);
  if (!url) return null;
  const lines = row.shifts ?? [];
  const first = lines[0];
  const values = { orgName: row.org_name, supplier: row.org_name, projectName: row.project_name ?? "" };
  switch (row.kind) {
    case "crew_request_received":
      if (!row.actor_name || !row.first_day || !row.last_day) return null;
      return buildRequest("crew.requestNew", row, url, { ...values, name: row.actor_name, from: mailDate(row.first_day), to: mailDate(row.last_day) });
    case "crew_request_more":
      if (!row.actor_name || !row.first_day || !row.last_day) return null;
      return buildRequest("crew.requestMore", row, url, { ...values, name: row.actor_name, from: mailDate(row.first_day), to: mailDate(row.last_day) }, [],
        row.ask_names ? [mailText("ask.supplierNew.names", "body", { orgName: row.org_name })] : []);
    case "crew_request_shift_changed": {
      if (!first) return null;
      const moved = Boolean(first.wasDay) && first.wasDay !== first.day;
      const on = (day: string, line: string) => (moved ? `${mailDate(day)}: ${line}` : line);
      const now = on(first.day, shiftRow(first.name, first.start, first.end, first.nextDay));
      // Without the old times (only Aangevraagd on the shift) the shift stands there with its new times.
      const rows: Array<[string, string]> = first.wasStart && first.wasEnd
        ? [
            [mailText("shift.field.was"), on(first.wasDay ?? first.day, shiftRow(first.name, first.wasStart, first.wasEnd, first.wasNextDay ?? false))],
            [mailText("shift.field.becomes"), now],
          ]
        : [dayRow(first)];
      const day = !moved && first.wasStart && first.wasEnd ? [mailDate(first.day)] : [];
      return buildRequest("crew.shiftChanged", row, url, { ...values, shift: shiftOnDay(first) }, rows, day);
    }
    case "crew_request_slot_cancelled":
      return buildRequest("crew.slotCancelled", row, url, values, shiftRows(lines));
    case "crew_request_cancelled":
      return buildRequest("crew.requestCancelled", row, url, values);
    case "shift_signed_off":
      if (!row.person_name || !first) return null;
      if (lines.length > 1) {
        return buildRequest("crew.signedOffMany", row, url, { ...values, name: row.person_name, count: String(lines.length) }, shiftRows(lines));
      }
      return buildRequest("crew.signedOff", row, url, { ...values, name: row.person_name, shift: shiftOnDay(first) }, shiftRows(lines));
    case "job_declined":
      return row.person_name ? buildRequest("crew.jobDeclined", row, url, { ...values, name: row.person_name }) : null;
    case "shift_times_declined":
      return row.person_name && first
        ? buildRequest("crew.timesDeclined", row, url, { ...values, name: row.person_name, shift: shiftOnDay(first) }, [dayRow(first)])
        : null;
    case "crew_request_names":
    case "crew_request_new_name":
      return buildRequest("crew.names", row, url, values);
    case "crew_request_unfilled":
      return buildRequest("crew.notSupplied", row, url, values);
    case "crew_request_declined":
      return buildRequest("crew.requestDeclined", row, url, values);
    case "shift_signed_off_crew":
      return buildRequest("shift.signedOffCrew", row, url, values);
    case "shift_planned":
      return buildRequest("shift.planned", row, url, values, shiftRows(lines));
    case "shift_changed":
      return first ? buildRequest("shift.changedStaff", row, url, values, [dayRow(first)]) : null;
    case "shift_removed":
      return first ? buildRequest("shift.removedStaff", row, url, { ...values, shift: shiftOnDay(first) }, [dayRow(first)]) : null;
    default:
      return null;
  }
}

/**
 * To the supplier: the zzp'er accepted his job under a request (mail.crew.jobAccepted), with the button to the
 * request (J12) in the group Crew leveren: the supplier does not manage the project of the company. orgName is the
 * company of the request.
 */
export function crewJobAcceptedMail(
  origin: string,
  to: string,
  crewRequestId: string,
  name: string,
  projectName: string,
  orgName: string,
): Mail {
  const values = { name, projectName, orgName };
  const { text, html } = render({
    paragraphs: [mailText("crew.jobAccepted", "body", values)],
    button: { label: mailText("crew.jobAccepted", "button", values), url: `${origin}${crewPaths.request}${crewRequestId}` },
    footer: footer(),
  });
  return { kind: "crew.jobAccepted", to, subject: mailText("crew.jobAccepted", "subject", values), text, html, group: "crew" };
}

/**
 * To the supplier: the zzp'er withdrew from his accepted job under a request (Ik kan toch niet, mail.crew.jobWithdrew),
 * with the button to the request (J12) in the group Crew leveren, as mail.crew.jobAccepted. Never his message.
 */
export function crewJobWithdrewMail(
  origin: string,
  to: string,
  crewRequestId: string,
  name: string,
  projectName: string,
  orgName: string,
): Mail {
  const values = { name, projectName, orgName };
  const { text, html } = render({
    paragraphs: [mailText("crew.jobWithdrew", "body", values)],
    button: { label: mailText("crew.jobWithdrew", "button", values), url: `${origin}${crewPaths.request}${crewRequestId}` },
    footer: footer(),
  });
  return { kind: "crew.jobWithdrew", to, subject: mailText("crew.jobWithdrew", "subject", values), text, html, group: "crew" };
}
