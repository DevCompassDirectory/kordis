// Dates and amounts the way KORDIS-DESIGN 8.3 writes them, with what the browser can do (ARCHITECTUUR 3.10).
// A day is a day and never shifts. A moment is shown in the time zone of the user.

const DAY = /^(\d{4})-(\d{2})-(\d{2})$/;

/** A day without time, such as 2026-03-14, as 14-03-2026. */
export function formatDay(day: string): string {
  const match = DAY.exec(day);
  if (!match) throw new Error(`Not a day: ${day}`);
  return `${match[3]}-${match[2]}-${match[1]}`;
}

function parts(moment: string, timeZone?: string) {
  const formatter = new Intl.DateTimeFormat("nl-NL", {
    timeZone,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  const values = Object.fromEntries(
    formatter
      .formatToParts(new Date(moment))
      .map((part) => [part.type, part.value]),
  );
  return values as Record<"day" | "month" | "year" | "hour" | "minute", string>;
}

/** The date of a moment, such as 14-03-2026, in the time zone of the user. */
export function formatMomentDate(moment: string, timeZone?: string): string {
  const { day, month, year } = parts(moment, timeZone);
  return `${day}-${month}-${year}`;
}

/** The time of a moment, 24 hours, such as 14:22. */
export function formatTime(moment: string, timeZone?: string): string {
  const { hour, minute } = parts(moment, timeZone);
  return `${hour}:${minute}`;
}

const money = new Intl.NumberFormat("nl-NL", {
  style: "currency",
  currency: "EUR",
});

const wholeMoney = new Intl.NumberFormat("nl-NL", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});

/**
 * An amount in cents, such as 4750, as € 47,50. With `whole`, a round amount has no cents:
 * 39500 as € 395. An amount with cents keeps them.
 */
export function formatMoney(
  cents: number,
  options: { whole?: boolean } = {},
): string {
  if (!Number.isInteger(cents)) throw new Error(`Cents are whole: ${cents}`);
  if (options.whole && cents % 100 === 0) return wholeMoney.format(cents / 100);
  return money.format(cents / 100);
}

/** The day of today, in the time zone of the user, as 2026-03-14. */
export function today(now: Date = new Date(), timeZone?: string): string {
  const { day, month, year } = parts(now.toISOString(), timeZone);
  return `${year}-${month}-${day}`;
}

/** A day plus a number of days, without time zones. */
export function addDays(day: string, days: number): string {
  const match = DAY.exec(day);
  if (!match) throw new Error(`Not a day: ${day}`);
  const date = new Date(
    Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]) + days),
  );
  return date.toISOString().slice(0, 10);
}

/** A month as 2027-06, written out: juni 2027. */
export function formatMonth(month: string): string {
  const [year, m] = month.split("-").map(Number) as [number, number];
  return new Intl.DateTimeFormat("nl-NL", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(year, m - 1, 15)));
}

/** The day of the week of a day, 0 is Sunday, as JavaScript and PostgreSQL count (DATABASE 9.1). */
export function dayOfWeek(day: string): number {
  const match = DAY.exec(day);
  if (!match) throw new Error(`Not a day: ${day}`);
  return new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]))).getUTCDay();
}

/** The name of a day of the week, 0 is Sunday: maandag, or short: ma. */
export function weekdayName(weekday: number, style: "long" | "short" = "long"): string {
  // 2023-01-01 was a Sunday.
  const date = new Date(Date.UTC(2023, 0, 1 + weekday));
  return new Intl.DateTimeFormat("nl-NL", { weekday: style, timeZone: "UTC" }).format(date).replace(".", "");
}

/** A short date for a strip of days: ma 3 mrt. */
export function formatShortDay(day: string): string {
  const match = DAY.exec(day);
  if (!match) throw new Error(`Not a day: ${day}`);
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  return new Intl.DateTimeFormat("nl-NL", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" })
    .format(date)
    .replace(/\./g, "");
}

/**
 * The two ends of a period for a head, as short as they can be: vr 15 and zo 17 jan 2027. The first day names its
 * month and year only where they differ from the last day. Without the weekday for a week: 11 and 17 jan 2027.
 */
export function shortPeriod(
  from: string,
  to: string,
  { weekday = true }: { weekday?: boolean } = {},
): { from: string; to: string } {
  const day = (d: string) => (weekday ? formatShortDay(d) : formatShortDay(d).split(" ").slice(1).join(" "));
  const end = `${day(to)} ${to.slice(0, 4)}`;
  if (from.slice(0, 4) !== to.slice(0, 4)) return { from: `${day(from)} ${from.slice(0, 4)}`, to: end };
  const start = day(from);
  return { from: from.slice(0, 7) === to.slice(0, 7) ? start.split(" ").slice(0, -1).join(" ") : start, to: end };
}

/** Names in a sentence: maandag en dinsdag, or maandag, dinsdag en vrijdag. */
export function formatList(items: string[]): string {
  return new Intl.ListFormat("nl-NL", { type: "conjunction" }).format(items);
}
