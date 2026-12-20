// An article checked more than half a year ago gets a line at the top (A16 8, A17 5, A22-A23 3).

const DAY = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Today in Amsterdam, as a day such as 2026-12-19. */
export function today(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Amsterdam", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

/** True when six calendar months have passed since the day. */
export function isStale(day: string, on: string = today()): boolean {
  const match = DAY.exec(day);
  if (!match) throw new Error(`Not a day: ${day}`);
  const [year, month, date] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const due = new Date(Date.UTC(year, month - 1 + 6, 1));
  const lastOfMonth = new Date(Date.UTC(due.getUTCFullYear(), due.getUTCMonth() + 1, 0)).getUTCDate();
  due.setUTCDate(Math.min(date, lastOfMonth));
  return on >= due.toISOString().slice(0, 10);
}
