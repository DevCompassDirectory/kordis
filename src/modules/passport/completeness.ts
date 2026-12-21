// What the passport still misses and what asks attention (F1 3, ARCHITECTUUR 3.57). In words, never as
// a percentage (F1 8). Pure functions, so the page and the tests count the same.
import { certificateStatus } from "~/core/status/certificateStatus";
import { intakeStatus } from "~/core/status/intakeStatus";
import type { Certificate, Insurance } from "./passport";

export type MissingItem = "certificates" | "intake" | "insurance";

export interface PassportFacts {
  /** A colleague or an employee: only certificates (F1 5). */
  member: boolean;
  certificates: Certificate[];
  insurances: Insurance[];
  intakeValidUntil: string | null;
}

export function missingItems(facts: PassportFacts): MissingItem[] {
  const active = facts.certificates.filter((c) => !c.archivedAt);
  const missing: MissingItem[] = [];
  if (active.length === 0) missing.push("certificates");
  if (facts.member) return missing;
  if (intakeStatus(facts.intakeValidUntil) === "missing") missing.push("intake");
  if (facts.insurances.length === 0) missing.push("insurance");
  return missing;
}

export type AttentionItem =
  | { kind: "certificate"; certificate: Certificate }
  | { kind: "insurance"; insurance: Insurance }
  | { kind: "intake"; validUntil: string };

/** A certificate or insurance that expires within thirty days or has expired, and an intake to renew. */
export function attentionItems(facts: PassportFacts, now: Date = new Date()): AttentionItem[] {
  const near = (validUntil: string | null) => {
    const status = certificateStatus({ held: true, validUntil }, now);
    return status === "expiring" || status === "expired";
  };
  const items: AttentionItem[] = [];
  for (const certificate of facts.certificates) if (!certificate.archivedAt && near(certificate.validUntil)) items.push({ kind: "certificate", certificate });
  if (facts.member) return items;
  for (const insurance of facts.insurances) if (near(insurance.validUntil)) items.push({ kind: "insurance", insurance });
  const intake = intakeStatus(facts.intakeValidUntil, now);
  if ((intake === "renew" || intake === "expired") && facts.intakeValidUntil) items.push({ kind: "intake", validUntil: facts.intakeValidUntil });
  return items;
}
