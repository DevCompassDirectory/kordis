// The control dates of T2 (DOSSIER 11.1): which part, how often, and whether it is due. What we check every
// quarter is due when the last check is more than three months ago. The threshold goes with the minimum
// wage, so it has no date to be due.
import type { CheckDate, CheckDates } from "~/core/auth/admin";

export type CheckPart = { key: string; part: "checklist" | "intake" | "threshold" | "country"; country?: string; date: CheckDate | null };

export function checkParts(dates: CheckDates): CheckPart[] {
  return [
    { key: "checklist", part: "checklist", date: dates.checklist },
    { key: "intake", part: "intake", date: dates.intake },
    { key: "threshold", part: "threshold", date: dates.threshold },
    ...dates.countries.map((c) => ({ key: `country-${c.country}`, part: "country" as const, country: c.country, date: c })),
  ];
}

export function quarterly(part: CheckPart): boolean {
  return part.part !== "threshold";
}

/** Due: checked every quarter and the last check is more than three months before today (both days). */
export function isDue(part: CheckPart, today: string): boolean {
  if (!quarterly(part) || !part.date) return false;
  const limit = new Date(`${today}T12:00:00Z`);
  limit.setUTCMonth(limit.getUTCMonth() - 3);
  return new Date(`${part.date.checked}T12:00:00Z`) < limit;
}
