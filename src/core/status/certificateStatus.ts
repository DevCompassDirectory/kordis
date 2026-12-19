import { addDays, today } from "~/core/i18n/format";

export type CertificateStatus = "valid" | "expiring" | "expired" | "no_expiry" | "missing";

/** The same limit as certificate_status() in the database (0002_functions.sql). */
export const EXPIRING_WITHIN_DAYS = 30;

/**
 * The status of a certificate or an insurance (KORDIS-COMPONENTS 3.4), with the limits of the SQL.
 * One that expires before the first day of a job counts as missing for that job (DATABASE 6.1).
 */
export function certificateStatus(
  certificate: { held: boolean; validUntil: string | null },
  now: Date = new Date(),
  startsOn?: string,
): CertificateStatus {
  if (!certificate.held) return "missing";
  const { validUntil } = certificate;
  if (validUntil === null) return "no_expiry";
  const day = today(now);
  if (validUntil < day) return "expired";
  if (startsOn && validUntil < startsOn) return "missing";
  if (validUntil < addDays(day, EXPIRING_WITHIN_DAYS)) return "expiring";
  return "valid";
}

/** Days from today until the day a certificate expires. */
export function daysUntil(validUntil: string, now: Date = new Date()): number {
  const from = Date.parse(`${today(now)}T00:00:00Z`);
  return Math.round((Date.parse(`${validUntil}T00:00:00Z`) - from) / 86_400_000);
}
