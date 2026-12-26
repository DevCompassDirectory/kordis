// From an iCalendar file to busy times (H6 10, F5 10): only begin, end and whether it is a whole day. A title, a
// place, the people or a description are read past and never kept. From today until a year ahead, repeats worked
// out in that period, at most 5000 times, each one as calendar_busy_valid (0070) wants it.
//
// What counts: every event the calendar gives as busy. Not an event marked free (TRANSP:TRANSPARENT, or Outlook's
// X-MICROSOFT-CDO-BUSYSTATUS:FREE), not a cancelled one, and not one from Kordis's own agendalink (its UID ends in
// @kordis, _shared/ical.ts), so a shift never clashes with itself. A whole day runs from midnight to midnight in
// Amsterdam, and over more days every day apart. A time without a zone counts as Amsterdam time.

export interface Busy {
  startsAt: string;
  endsAt: string;
  allDay: boolean;
}

export interface ParsedCalendar {
  busy: Busy[];
  /** The file is Kordis's own agendalink (its PRODID). */
  kordis: boolean;
}

export const MAX_BUSY = 5000;
const DAY = 86_400_000;
const AMSTERDAM = "Europe/Amsterdam";
/** At most this many repeats of one series are kept, and this many periods are walked through. */
const MAX_PER_SERIES = 2000;
const MAX_PERIODS = 100_000;

// ------------------------------------------------------------------ lines and components
interface Prop {
  name: string;
  params: Record<string, string>;
  value: string;
}

interface Component {
  name: string;
  props: Prop[];
  children: Component[];
}

/** The lines of the file, with folded lines joined again (RFC 5545 3.1). */
export function unfold(text: string): string[] {
  const lines: string[] = [];
  for (const raw of text.replace(/^\uFEFF/, "").split(/\r\n|\n|\r/)) {
    if ((raw.startsWith(" ") || raw.startsWith("\t")) && lines.length > 0) lines[lines.length - 1] += raw.slice(1);
    else if (raw.trim() !== "") lines.push(raw);
  }
  return lines;
}

function parseLine(line: string): Prop | null {
  let quoted = false;
  const cuts: number[] = [];
  let colon = -1;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === '"') quoted = !quoted;
    else if (!quoted && c === ";") cuts.push(i);
    else if (!quoted && c === ":") {
      colon = i;
      break;
    }
  }
  if (colon < 0) return null;
  const head = line.slice(0, colon);
  const parts: string[] = [];
  let from = 0;
  for (const cut of cuts) {
    parts.push(head.slice(from, cut));
    from = cut + 1;
  }
  parts.push(head.slice(from));
  const name = (parts.shift() ?? "").trim().toUpperCase().replace(/^[^.]*\./, "");
  const params: Record<string, string> = {};
  for (const part of parts) {
    const eq = part.indexOf("=");
    if (eq < 0) continue;
    params[part.slice(0, eq).trim().toUpperCase()] = part.slice(eq + 1).trim().replace(/^"|"$/g, "");
  }
  return { name, params, value: line.slice(colon + 1).trim() };
}

function parseComponents(text: string): Component {
  const root: Component = { name: "ROOT", props: [], children: [] };
  const stack: Component[] = [root];
  for (const line of unfold(text)) {
    const prop = parseLine(line);
    if (!prop) continue;
    const top = stack[stack.length - 1] ?? root;
    if (prop.name === "BEGIN") {
      const child: Component = { name: prop.value.toUpperCase(), props: [], children: [] };
      top.children.push(child);
      stack.push(child);
    } else if (prop.name === "END") {
      if (stack.length > 1 && top.name === prop.value.toUpperCase()) stack.pop();
    } else {
      top.props.push(prop);
    }
  }
  return root;
}

function first(component: Component, name: string): Prop | undefined {
  return component.props.find((p) => p.name === name);
}

function all(component: Component, name: string): Prop[] {
  return component.props.filter((p) => p.name === name);
}

// ------------------------------------------------------------------ days and moments
// A day is a number of days since 1970-01-01; a wall time is the clock in some zone, written as if it were UTC.

interface Stamp {
  day: number;
  /** Milliseconds since midnight. */
  ms: number;
  date: boolean;
  utc: boolean;
}

function parseStamp(value: string): Stamp | null {
  const match = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?$/i.exec(value.trim());
  if (!match) return null;
  const [, y, mo, d, h, mi, s, z] = match;
  const year = Number(y);
  const month = Number(mo);
  const dayOfMonth = Number(d);
  if (month < 1 || month > 12 || dayOfMonth < 1 || dayOfMonth > daysInMonth(year, month)) return null;
  const day = Math.floor(Date.UTC(year, month - 1, dayOfMonth) / DAY);
  if (h === undefined) return { day, ms: 0, date: true, utc: false };
  const hours = Number(h);
  const minutes = Number(mi);
  const seconds = Number(s ?? "0");
  if (hours > 24 || minutes > 59 || seconds > 60) return null;
  return { day, ms: ((hours * 60 + minutes) * 60 + Math.min(seconds, 59)) * 1000, date: false, utc: z !== undefined };
}

function civil(day: number): { y: number; m: number; d: number; wd: number } {
  const date = new Date(day * DAY);
  return { y: date.getUTCFullYear(), m: date.getUTCMonth() + 1, d: date.getUTCDate(), wd: date.getUTCDay() };
}

function dayOf(y: number, m: number, d: number): number {
  return Math.floor(Date.UTC(y, m - 1, d) / DAY);
}

function daysInMonth(y: number, m: number): number {
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

/** P1D, PT1H30M, -P1W: in milliseconds, days as 24 hours. Null when it is not a duration. */
function parseDuration(value: string): number | null {
  const match = /^([+-])?P(?:(\d+)W)?(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/i.exec(value.trim());
  if (!match || value.trim().length <= 1) return null;
  const [, sign, w, d, h, m, s] = match;
  const ms = ((((Number(w ?? 0) * 7 + Number(d ?? 0)) * 24 + Number(h ?? 0)) * 60 + Number(m ?? 0)) * 60 + Number(s ?? 0)) * 1000;
  return sign === "-" ? -ms : ms;
}

function parseOffset(value: string | undefined): number | null {
  const match = /^([+-])(\d{2})(\d{2})(\d{2})?$/.exec((value ?? "").trim());
  if (!match) return null;
  const [, sign, h, m, s] = match;
  const ms = ((Number(h) * 60 + Number(m)) * 60 + Number(s ?? 0)) * 1000;
  return sign === "-" ? -ms : ms;
}

// ------------------------------------------------------------------ zones
interface Zone {
  /** Wall time minus UTC, at a moment in UTC. */
  offsetAt: (utc: number) => number;
}

const UTC_ZONE: Zone = { offsetAt: () => 0 };
const formatters = new Map<string, Intl.DateTimeFormat>();

function formatter(name: string): Intl.DateTimeFormat | null {
  const known = formatters.get(name);
  if (known) return known;
  try {
    const made = new Intl.DateTimeFormat("en-US", {
      timeZone: name,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    formatters.set(name, made);
    return made;
  } catch {
    return null;
  }
}

function ianaZone(name: string): Zone | null {
  const f = formatter(name);
  if (!f) return null;
  return {
    offsetAt: (utc) => {
      const at = Math.floor(utc / 1000) * 1000;
      const parts = f.formatToParts(new Date(at));
      const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
      return Date.UTC(get("year"), get("month") - 1, get("day"), get("hour") % 24, get("minute"), get("second")) - at;
    },
  };
}

const amsterdam = ianaZone(AMSTERDAM) ?? UTC_ZONE;

/** A wall time in a zone, as a moment in UTC. */
function toUtc(zone: Zone, wall: number): number {
  const guess = wall - zone.offsetAt(wall);
  const offset = zone.offsetAt(guess);
  return wall - offset;
}

function amsterdamMidnight(day: number): number {
  return toUtc(amsterdam, day * DAY);
}

/** The names Outlook and Exchange give zones, for the zones near us and a few others. */
const windowsZones: Record<string, string> = {
  "w. europe standard time": "Europe/Berlin",
  "romance standard time": "Europe/Paris",
  "central europe standard time": "Europe/Budapest",
  "central european standard time": "Europe/Warsaw",
  "gmt standard time": "Europe/London",
  "greenwich standard time": "Atlantic/Reykjavik",
  "e. europe standard time": "Europe/Chisinau",
  "fle standard time": "Europe/Helsinki",
  "gtb standard time": "Europe/Bucharest",
  "turkey standard time": "Europe/Istanbul",
  "russian standard time": "Europe/Moscow",
  "utc": "UTC",
  "coordinated universal time": "UTC",
  "eastern standard time": "America/New_York",
  "central standard time": "America/Chicago",
  "mountain standard time": "America/Denver",
  "pacific standard time": "America/Los_Angeles",
  "arabian standard time": "Asia/Dubai",
  "india standard time": "Asia/Kolkata",
  "china standard time": "Asia/Shanghai",
  "singapore standard time": "Asia/Singapore",
  "tokyo standard time": "Asia/Tokyo",
  "aus eastern standard time": "Australia/Sydney",
};

function namedZone(tzid: string): Zone | null {
  const direct = ianaZone(tzid);
  if (direct) return direct;
  // /mozilla.org/20050126_1/Europe/Amsterdam and the like: the last parts as a name.
  const parts = tzid.split("/").filter(Boolean);
  for (let i = 0; i < parts.length - 1; i++) {
    const zone = ianaZone(parts.slice(i).join("/"));
    if (zone) return zone;
  }
  const windows = windowsZones[tzid.trim().toLowerCase()];
  return windows ? ianaZone(windows) : null;
}

/** A zone from its VTIMEZONE: the moments its offset changes, from the STANDARD and DAYLIGHT parts. */
function definedZone(tz: Component, fromDay: number, toDay: number): Zone | null {
  const location = first(tz, "X-LIC-LOCATION")?.value;
  if (location) {
    const zone = ianaZone(location);
    if (zone) return zone;
  }
  const onsets: { utc: number; offset: number }[] = [];
  let earliest: { utc: number; before: number } | null = null;
  for (const part of tz.children) {
    if (part.name !== "STANDARD" && part.name !== "DAYLIGHT") continue;
    const from = parseOffset(first(part, "TZOFFSETFROM")?.value);
    const to = parseOffset(first(part, "TZOFFSETTO")?.value);
    const start = parseStamp(first(part, "DTSTART")?.value ?? "");
    if (from === null || to === null || !start) continue;
    const startWall = start.day * DAY + start.ms;
    const ruleProp = first(part, "RRULE");
    const rule = ruleProp ? parseRule(ruleProp.value) : null;
    const walls = rule
      ? expand(rule, start.day, start.ms, rule.until ? rule.until.day * DAY + (rule.until.date ? DAY - 1 : rule.until.ms) : null, toDay + 400, (fromDay - 800) * DAY)
      : [startWall];
    for (const rdate of all(part, "RDATE")) {
      for (const v of rdate.value.split(",")) {
        const s = parseStamp(v);
        if (s) walls.push(s.day * DAY + s.ms);
      }
    }
    for (const wall of walls) onsets.push({ utc: wall - from, offset: to });
    if (!earliest || startWall - from < earliest.utc) earliest = { utc: startWall - from, before: from };
  }
  if (onsets.length === 0 || !earliest) return null;
  onsets.sort((a, b) => a.utc - b.utc);
  const before = earliest.before;
  return {
    offsetAt: (utc) => {
      let offset = before;
      for (const onset of onsets) {
        if (onset.utc > utc) break;
        offset = onset.offset;
      }
      return offset;
    },
  };
}

// ------------------------------------------------------------------ repeats (RFC 5545 3.3.10)
type Freq = "DAILY" | "WEEKLY" | "MONTHLY" | "YEARLY";

interface Rule {
  freq: Freq;
  interval: number;
  count: number | null;
  until: Stamp | null;
  byDay: { n: number; wd: number }[];
  byMonthDay: number[];
  byMonth: number[];
  bySetPos: number[];
  wkst: number;
}

const weekdays: Record<string, number> = { SU: 0, MO: 1, TU: 2, WE: 3, TH: 4, FR: 5, SA: 6 };

function numbers(value: string | undefined, min: number, max: number): number[] {
  if (!value) return [];
  return value
    .split(",")
    .map((v) => Number(v.trim()))
    .filter((n) => Number.isInteger(n) && n !== 0 && Math.abs(n) >= min && Math.abs(n) <= max);
}

/** The rule, or null when its frequency is one Kordis does not work out (then only the first time counts). */
function parseRule(value: string): Rule | null {
  const parts: Record<string, string> = {};
  for (const piece of value.split(";")) {
    const eq = piece.indexOf("=");
    if (eq > 0) parts[piece.slice(0, eq).trim().toUpperCase()] = piece.slice(eq + 1).trim().toUpperCase();
  }
  const freq = parts.FREQ;
  if (freq !== "DAILY" && freq !== "WEEKLY" && freq !== "MONTHLY" && freq !== "YEARLY") return null;
  const interval = Math.max(1, Math.min(1000, Number(parts.INTERVAL ?? "1") || 1));
  const countValue = parts.COUNT ? Number(parts.COUNT) : null;
  const byDay: { n: number; wd: number }[] = [];
  for (const piece of (parts.BYDAY ?? "").split(",")) {
    const match = /^([+-]?\d{1,2})?(SU|MO|TU|WE|TH|FR|SA)$/.exec(piece.trim());
    if (match?.[2]) byDay.push({ n: match[1] ? Number(match[1]) : 0, wd: weekdays[match[2]] ?? 0 });
  }
  return {
    freq,
    interval,
    count: countValue !== null && Number.isInteger(countValue) && countValue > 0 ? countValue : null,
    until: parts.UNTIL ? parseStamp(parts.UNTIL) : null,
    byDay,
    byMonthDay: numbers(parts.BYMONTHDAY, 1, 31),
    byMonth: numbers(parts.BYMONTH, 1, 12).filter((n) => n > 0),
    bySetPos: numbers(parts.BYSETPOS, 1, 366),
    wkst: weekdays[parts.WKST ?? "MO"] ?? 1,
  };
}

function pickNth<T>(list: T[], n: number): T[] {
  if (n === 0) return list;
  const item = n > 0 ? list[n - 1] : list[list.length + n];
  return item === undefined ? [] : [item];
}

/** The days of one month that the rule gives, sorted. */
function monthDays(y: number, m: number, rule: Rule, startDom: number): number[] {
  const dim = daysInMonth(y, m);
  const firstDay = dayOf(y, m, 1);
  let doms: number[] | null = null;
  if (rule.byMonthDay.length > 0) {
    doms = rule.byMonthDay.map((n) => (n > 0 ? n : dim + 1 + n)).filter((n) => n >= 1 && n <= dim);
  }
  if (rule.byDay.length > 0) {
    const fromDays: number[] = [];
    for (const { n, wd } of rule.byDay) {
      const matching: number[] = [];
      for (let d = 1; d <= dim; d++) if (civil(firstDay + d - 1).wd === wd) matching.push(d);
      fromDays.push(...pickNth(matching, n));
    }
    doms = doms ? doms.filter((d) => fromDays.includes(d)) : fromDays;
  }
  if (!doms) doms = startDom <= dim ? [startDom] : [];
  return [...new Set(doms)].sort((a, b) => a - b).map((d) => firstDay + d - 1);
}

function yearDaysByWeekday(y: number, rule: Rule): number[] {
  const start = dayOf(y, 1, 1);
  const end = dayOf(y + 1, 1, 1);
  const out: number[] = [];
  for (const { n, wd } of rule.byDay) {
    const matching: number[] = [];
    for (let d = start; d < end; d++) if (civil(d).wd === wd) matching.push(d);
    out.push(...pickNth(matching, n));
  }
  return out;
}

/** The days of period k of the rule, and the first day of that period. */
function period(rule: Rule, k: number, startDay: number): { from: number; days: number[] } {
  const start = civil(startDay);
  const inMonth = (day: number) => rule.byMonth.length === 0 || rule.byMonth.includes(civil(day).m);
  let from: number;
  let days: number[];
  switch (rule.freq) {
    case "DAILY": {
      from = startDay + k * rule.interval;
      const c = civil(from);
      const dim = daysInMonth(c.y, c.m);
      const okMonthDay = rule.byMonthDay.length === 0 || rule.byMonthDay.some((n) => (n > 0 ? n : dim + 1 + n) === c.d);
      const okDay = rule.byDay.length === 0 || rule.byDay.some((b) => b.wd === c.wd);
      days = okMonthDay && okDay ? [from] : [];
      break;
    }
    case "WEEKLY": {
      from = startDay - ((start.wd - rule.wkst + 7) % 7) + k * 7 * rule.interval;
      const wds = rule.byDay.length > 0 ? rule.byDay.map((b) => b.wd) : [start.wd];
      days = [...new Set(wds.map((wd) => from + ((wd - rule.wkst + 7) % 7)))].sort((a, b) => a - b);
      break;
    }
    case "MONTHLY": {
      const index = start.y * 12 + (start.m - 1) + k * rule.interval;
      const y = Math.floor(index / 12);
      const m = (index % 12) + 1;
      from = dayOf(y, m, 1);
      days = monthDays(y, m, rule, start.d);
      break;
    }
    case "YEARLY": {
      const y = start.y + k * rule.interval;
      from = dayOf(y, 1, 1);
      if (rule.byMonth.length > 0) {
        days = rule.byMonth.flatMap((m) => monthDays(y, m, rule, start.d));
      } else if (rule.byMonthDay.length > 0) {
        days = Array.from({ length: 12 }, (_, i) => monthDays(y, i + 1, rule, start.d)).flat();
      } else if (rule.byDay.length > 0) {
        days = yearDaysByWeekday(y, rule);
      } else {
        days = start.d <= daysInMonth(y, start.m) ? [dayOf(y, start.m, start.d)] : [];
      }
      days = [...new Set(days)].sort((a, b) => a - b);
      break;
    }
  }
  days = days.filter(inMonth);
  if (rule.bySetPos.length > 0) {
    const sorted = days;
    days = [...new Set(rule.bySetPos.flatMap((pos) => pickNth(sorted, pos)))].sort((a, b) => a - b);
  }
  return { from, days };
}

/**
 * The wall times of a series: the first time always, then what the rule gives after it, until UNTIL, COUNT or the
 * day `endDay`. Only times from `minWall` on are kept; the ones before still count for COUNT.
 */
function expand(rule: Rule, startDay: number, timeMs: number, untilWall: number | null, endDay: number, minWall: number): number[] {
  const startWall = startDay * DAY + timeMs;
  const out: number[] = startWall >= minWall ? [startWall] : [];
  let count = 1;
  if (rule.count !== null && count >= rule.count) return out;
  for (let k = 0; k < MAX_PERIODS; k++) {
    const { from, days } = period(rule, k, startDay);
    if (from >= endDay) break;
    for (const day of days) {
      const wall = day * DAY + timeMs;
      if (wall <= startWall) continue;
      if (untilWall !== null && wall > untilWall) return out;
      if (day >= endDay) return out;
      count++;
      if (wall >= minWall) out.push(wall);
      if ((rule.count !== null && count >= rule.count) || out.length >= MAX_PER_SERIES) return out;
    }
  }
  return out;
}

// ------------------------------------------------------------------ events
interface Window {
  fromDay: number;
  toDay: number;
  fromUtc: number;
  toUtc: number;
}

interface Occurrence {
  allDay: boolean;
  /** For a whole day: the first day and how many. */
  day: number;
  days: number;
  /** For a time: begin and end in UTC. */
  startUtc: number;
  endUtc: number;
}

function isFree(event: Component): boolean {
  const status = first(event, "STATUS")?.value.toUpperCase();
  const transp = first(event, "TRANSP")?.value.toUpperCase();
  const busy = first(event, "X-MICROSOFT-CDO-BUSYSTATUS")?.value.toUpperCase();
  return status === "CANCELLED" || transp === "TRANSPARENT" || busy === "FREE";
}

/** An event from Kordis's own agendalink: _shared/ical.ts gives every event the UID <id>@kordis. */
export function isKordisUid(uid: string | undefined): boolean {
  return /@kordis$/i.test((uid ?? "").trim());
}

interface Times {
  start: Stamp;
  zone: Zone;
  allDay: boolean;
}

class Calendar {
  private zones = new Map<string, Zone>();
  constructor(
    private timezones: Map<string, Component>,
    private window: Window,
  ) {}

  zone(tzid: string | undefined): Zone {
    if (!tzid) return amsterdam;
    const known = this.zones.get(tzid);
    if (known) return known;
    const defined = this.timezones.get(tzid);
    const zone = namedZone(tzid) ?? (defined ? definedZone(defined, this.window.fromDay, this.window.toDay) : null) ?? amsterdam;
    this.zones.set(tzid, zone);
    return zone;
  }

  times(prop: Prop | undefined): Times | null {
    if (!prop) return null;
    const start = parseStamp(prop.value);
    if (!start) return null;
    const allDay = start.date || prop.params.VALUE?.toUpperCase() === "DATE";
    return { start, allDay, zone: start.utc ? UTC_ZONE : this.zone(prop.params.TZID) };
  }

  /** A moment of a property (EXDATE, RECURRENCE-ID) as a key: the day for a whole day, the moment for a time. */
  keys(prop: Prop, allDay: boolean, eventZone: Zone): string[] {
    const keys: string[] = [];
    for (const v of prop.value.split(",")) {
      const s = parseStamp(v);
      if (!s) continue;
      if (allDay || s.date) {
        keys.push(`d:${s.day}`);
      } else {
        const zone = s.utc ? UTC_ZONE : prop.params.TZID ? this.zone(prop.params.TZID) : eventZone;
        keys.push(`t:${toUtc(zone, s.day * DAY + s.ms)}`);
      }
    }
    return keys;
  }

  /** The times of one event, with its repeats. `skip` holds the keys of times that do not count. */
  occurrences(event: Component, skip: Set<string>, single: boolean): Occurrence[] {
    const t = this.times(first(event, "DTSTART"));
    if (!t) return [];
    const { start, zone, allDay } = t;
    const ruleProp = single ? undefined : first(event, "RRULE");
    const rule = ruleProp ? parseRule(ruleProp.value) : null;
    const out: Occurrence[] = [];
    const extra = single ? [] : all(event, "RDATE").flatMap((p) => p.value.split(",").map((v) => ({ v: v.split("/")[0] ?? "", tzid: p.params.TZID })));

    if (allDay) {
      const end = this.times(first(event, "DTEND"));
      const duration = parseDuration(first(event, "DURATION")?.value ?? "");
      let days = 1;
      if (end) days = end.start.day - start.day;
      else if (duration !== null) days = Math.ceil(duration / DAY);
      if (days < 1) days = 1;
      const untilWall = rule?.until ? rule.until.day * DAY + (rule.until.date ? DAY - 1 : rule.until.ms) : null;
      const walls = rule ? expand(rule, start.day, 0, untilWall, this.window.toDay, (this.window.fromDay - days) * DAY) : [start.day * DAY];
      for (const e of extra) {
        const s = parseStamp(e.v);
        if (s) walls.push(s.day * DAY);
      }
      for (const wall of new Set(walls)) {
        const day = Math.floor(wall / DAY);
        if (skip.has(`d:${day}`)) continue;
        out.push({ allDay: true, day, days, startUtc: 0, endUtc: 0 });
      }
      return out;
    }

    const startWall = start.day * DAY + start.ms;
    const startUtc = toUtc(zone, startWall);
    let duration = 0;
    const endTimes = this.times(first(event, "DTEND"));
    const durationValue = parseDuration(first(event, "DURATION")?.value ?? "");
    if (endTimes) {
      const endWall = endTimes.start.day * DAY + endTimes.start.ms;
      duration = toUtc(endTimes.start.date ? zone : endTimes.zone, endWall) - startUtc;
    } else if (durationValue !== null) {
      duration = durationValue;
    }
    if (duration <= 0) return [];
    let untilWall: number | null = null;
    if (rule?.until) {
      const u = rule.until;
      if (u.date) untilWall = u.day * DAY + DAY - 1;
      else if (u.utc) {
        const utc = u.day * DAY + u.ms;
        untilWall = utc + zone.offsetAt(utc);
      } else untilWall = u.day * DAY + u.ms;
    }
    const walls = rule
      ? expand(rule, start.day, start.ms, untilWall, this.window.toDay + 1, this.window.fromUtc - duration - 2 * DAY)
      : [startWall];
    const moments = walls.map((wall) => toUtc(zone, wall));
    for (const e of extra) {
      const s = parseStamp(e.v);
      if (!s) continue;
      const z = s.utc ? UTC_ZONE : e.tzid ? this.zone(e.tzid) : zone;
      moments.push(s.date ? toUtc(zone, s.day * DAY + start.ms) : toUtc(z, s.day * DAY + s.ms));
    }
    for (const utc of new Set(moments)) {
      if (skip.has(`t:${utc}`)) continue;
      if (skip.has(`d:${Math.floor((utc + zone.offsetAt(utc)) / DAY)}`)) continue;
      out.push({ allDay: false, day: 0, days: 0, startUtc: utc, endUtc: utc + duration });
    }
    return out;
  }
}

/** The window: from midnight today in Amsterdam until the same day a year later. */
function windowFrom(now: Date): Window {
  const utc = now.getTime();
  const fromDay = Math.floor((utc + amsterdam.offsetAt(utc)) / DAY);
  const c = civil(fromDay);
  const toDay = dayOf(c.y + 1, c.m, c.d);
  return { fromDay, toDay, fromUtc: amsterdamMidnight(fromDay), toUtc: amsterdamMidnight(toDay) };
}

/** The busy times in a file, from today until a year ahead. */
export function busyTimes(text: string, now: Date): ParsedCalendar {
  const window = windowFrom(now);
  const root = parseComponents(text);
  const calendars = root.children.filter((c) => c.name === "VCALENDAR");
  const kordis = calendars.some((c) => /\/\/kordis\/\//i.test(first(c, "PRODID")?.value ?? ""));
  const timezones = new Map<string, Component>();
  const events: Component[] = [];
  for (const cal of calendars) {
    for (const child of cal.children) {
      if (child.name === "VTIMEZONE") {
        const id = first(child, "TZID")?.value;
        if (id) timezones.set(id, child);
      } else if (child.name === "VEVENT") {
        events.push(child);
      }
    }
  }
  const calendar = new Calendar(timezones, window);

  // Per UID the series and the times that were moved or changed (RECURRENCE-ID).
  const masters: Component[] = [];
  const moved = new Map<string, Component[]>();
  for (const event of events) {
    const uid = first(event, "UID")?.value ?? "";
    if (isKordisUid(uid)) continue;
    if (first(event, "RECURRENCE-ID")) {
      const list = moved.get(uid) ?? [];
      list.push(event);
      moved.set(uid, list);
    } else {
      masters.push(event);
    }
  }

  const found: Occurrence[] = [];
  const usedMoved = new Set<Component>();
  for (const master of masters) {
    const uid = first(master, "UID")?.value ?? "";
    const t = calendar.times(first(master, "DTSTART"));
    if (!t) continue;
    const skip = new Set<string>();
    for (const ex of all(master, "EXDATE")) for (const key of calendar.keys(ex, t.allDay, t.zone)) skip.add(key);
    for (const change of uid ? (moved.get(uid) ?? []) : []) {
      const rid = first(change, "RECURRENCE-ID");
      if (rid) for (const key of calendar.keys(rid, t.allDay, t.zone)) skip.add(key);
    }
    if (!isFree(master)) found.push(...calendar.occurrences(master, skip, false));
  }
  for (const list of moved.values()) {
    for (const change of list) {
      if (usedMoved.has(change) || isFree(change)) continue;
      usedMoved.add(change);
      found.push(...calendar.occurrences(change, new Set(), true));
    }
  }

  const seen = new Set<string>();
  const busy: { s: number; e: number; allDay: boolean }[] = [];
  const add = (s: number, e: number, allDay: boolean) => {
    const key = `${s}/${e}/${allDay}`;
    if (e <= s || seen.has(key)) return;
    seen.add(key);
    busy.push({ s, e, allDay });
  };
  for (const o of found) {
    if (o.allDay) {
      for (let i = 0; i < o.days; i++) {
        const day = o.day + i;
        if (day < window.fromDay || day >= window.toDay) continue;
        add(amsterdamMidnight(day), amsterdamMidnight(day + 1), true);
      }
    } else {
      if (o.endUtc <= window.fromUtc || o.startUtc >= window.toUtc) continue;
      add(Math.max(o.startUtc, window.fromUtc), Math.min(o.endUtc, window.toUtc), false);
    }
  }
  busy.sort((a, b) => a.s - b.s || a.e - b.e);
  return {
    busy: busy.slice(0, MAX_BUSY).map((b) => ({ startsAt: new Date(b.s).toISOString(), endsAt: new Date(b.e).toISOString(), allDay: b.allDay })),
    kordis,
  };
}
