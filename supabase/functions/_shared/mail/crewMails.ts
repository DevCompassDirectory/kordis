// The mails of a crew supplier and its agreement (TEKSTEN-MAILS 8, Crew leveren, J10, ARCHITECTUUR 3.107). A mail
// says that something lies ready and the button opens J10 on the side of whoever gets it. Never a price, a
// surcharge or a note. The rows come from crew_mail_rows (0083), one per notification, with the group of the
// preferences per side: Crew leveren for the supplier, Planning for the company that hires (H5).
// mail.crew.supplierInvite is not sent during the pilot (J10 5): there is no link page for it yet.
import { mailDate } from "./jobMails.ts";
import type { Mail, MailGroup } from "./send.ts";
import { mailText, render } from "./templates.ts";

/** Equal to networkSuppliers in src/core/routing/paths.ts (J10); a test keeps them equal. */
export const crewPaths = { agreements: "/netwerk/afspraken" } as const;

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
