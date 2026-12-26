// The values of a FilterBar as plain strings, so they fit in the address (COMPONENTS 4.12). A period is one
// string "YYYY-MM-DD|YYYY-MM-DD" with either side empty; a toggle that is on is "1", off is null.

/** The value of a toggle that is on. Off is null. */
export const toggleOn = "1";

const day = /^\d{4}-\d{2}-\d{2}$/;

/** A day as 2027-06-12, or null for anything else. */
export function cleanDay(value: string | null | undefined): string | null {
  return value && day.test(value) ? value : null;
}

/** The two days of a period value. A side that is empty or not a day is null. */
export function splitPeriod(value: string | null | undefined): {
  from: string | null;
  to: string | null;
} {
  if (!value) return { from: null, to: null };
  const [from, to] = value.split("|");
  return { from: cleanDay(from), to: cleanDay(to) };
}

/** One period value from two days, or null when both are empty. */
export function joinPeriod(
  from: string | null | undefined,
  to: string | null | undefined,
): string | null {
  const start = cleanDay(from);
  const end = cleanDay(to);
  return start || end ? `${start ?? ""}|${end ?? ""}` : null;
}
