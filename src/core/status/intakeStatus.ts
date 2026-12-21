import { addDays, today } from "~/core/i18n/format";

export type IntakeStatus = "filled" | "renew" | "expired" | "missing";

/** The last thirty days of a year an intake asks to be renewed (F02 5). */
export const RENEW_WITHIN_DAYS = 30;

/**
 * The status of the entrepreneur intake (KORDIS-COMPONENTS 3.4, ARCHITECTUUR 3.56). It counts from
 * valid_until in profile_intakes: valid up to and including that day, as the database checks with
 * valid_until >= current_date. Four states, as TEKSTEN-APP-M1 1 has them.
 */
export function intakeStatus(validUntil: string | null, now: Date = new Date()): IntakeStatus {
  if (validUntil === null) return "missing";
  const day = today(now);
  if (validUntil < day) return "expired";
  if (validUntil < addDays(day, RENEW_WITHIN_DAYS)) return "renew";
  return "filled";
}
